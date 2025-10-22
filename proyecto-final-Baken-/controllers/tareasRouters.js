const express = require('express')
const Tarea = require('../models/tarea')
const User = require('../models/user')
const RespuestaTarea = require('../models/respuestaTarea')
const { userExtractor } = require('../utils/middleware')

const tareasRouter = express.Router()

// Ruta para obtener las tareas del usuario actual
tareasRouter.get('/mis-tareas', userExtractor, async (request, response) => {
  try {
    const user = request.user;
    console.log('Usuario solicitando tareas:', user.id);

    const tareas = await Tarea.findAll({
      include: [{
        model: User,
        as: 'autor',
        attributes: ['username', 'name', 'Rol']
      }, {
        model: RespuestaTarea,
        as: 'respuestasTarea',
        where: { usuarioId: user.id },
        required: false
      }],
      order: [['fechaLimite', 'ASC']]
    });

    // Formatear las tareas con sus respuestas
    const tareasFormateadas = tareas.map(tarea => {
      const tareaJSON = tarea.toJSON();
      const respuestasUsuario = tareaJSON.respuestasTarea?.[0]?.respuestas || null;
      const puntajeUsuario = tareaJSON.respuestasTarea?.[0]?.puntaje || null;

      console.log(`Tarea ${tareaJSON.id} - Respuestas:`, respuestasUsuario);

      return {
        ...tareaJSON,
        respuestasUsuario,
        puntajeUsuario,
        completada: respuestasUsuario ? 
          respuestasUsuario.filter(r => r !== null).length === tareaJSON.preguntas.length : 
          false
      };
    });

    console.log('Total tareas enviadas:', tareasFormateadas.length);
    response.json(tareasFormateadas);

  } catch (error) {
    console.error('Error al obtener tareas:', error);
    response.status(500).json({ 
      error: 'Error al obtener las tareas',
      details: error.message 
    });
  }
})

// POST para crear tarea con preguntas
tareasRouter.post('/', async (req, res) => {
  try {
    const { titulo, descripcion, fechaLimite, preguntas } = req.body
    const user = req.user // El middleware userExtractor ya se encarga de verificar el token

    if (!user) {
      return res.status(401).json({ error: 'Token inválido o faltante' })
    }

    // Validación básica
    if (!titulo) {
      return res.status(400).json({ error: 'El título es obligatorio' })
    }

    if (!fechaLimite) {
      return res.status(400).json({ error: 'La fecha límite es obligatoria' })
    }

    // Validación de preguntas
    if (!preguntas || !Array.isArray(preguntas) || preguntas.length === 0) {
      return res.status(400).json({ error: 'Debe proporcionar al menos una pregunta' })
    }

    // Validar estructura de cada pregunta
    for (const pregunta of preguntas) {
      if (!pregunta.pregunta) {
        return res.status(400).json({ error: 'Cada pregunta debe tener un texto' })
      }
      
      if (!pregunta.opciones || !Array.isArray(pregunta.opciones) || pregunta.opciones.length === 0) {
        return res.status(400).json({ error: 'Cada pregunta debe tener al menos una opción' })
      }

      // Verificar que haya exactamente una respuesta correcta
      const opcionesCorrectas = pregunta.opciones.filter(opcion => opcion.esCorrecta)
      if (opcionesCorrectas.length !== 1) {
        return res.status(400).json({ 
          error: 'Cada pregunta debe tener exactamente una opción correcta' 
        })
      }
    }

    const nuevaTarea = await Tarea.create({
      titulo,
      descripcion,
      fechaLimite: new Date(fechaLimite),
      preguntas: preguntas,
      creadorId: user.id
    })

    // Obtener la tarea con la información del usuario
    const tareaConUsuario = await Tarea.findOne({
      where: { id: nuevaTarea.id },
      include: [{
        model: User,
        as: 'autor',
        attributes: ['username', 'name', 'Rol']
      }]
    })

    res.status(201).json(tareaConUsuario)
  } catch (error) {
    console.error('Error al crear tarea:', error)
    res.status(500).json({ error: error.message })
  }
})

// POST para responder una pregunta específica de una tarea
tareasRouter.post('/:id/responder', userExtractor, async (request, response) => {
  try {
    const { preguntaIndex, respuestaIndex } = request.body
    const user = request.user
    const tareaId = request.params.id

    console.log('Datos recibidos:', {
      preguntaIndex,
      respuestaIndex,
      tareaId,
      userId: user.id
    })

    // Buscar la tarea
    const tarea = await Tarea.findByPk(tareaId)
    if (!tarea) {
      return response.status(404).json({ error: 'Tarea no encontrada' })
    }

    // Verificar que el índice de pregunta sea válido
    if (!tarea.preguntas[preguntaIndex]) {
      return response.status(400).json({ error: 'Pregunta no válida' })
    }

    // Buscar o crear respuesta
    const [respuestaTarea, created] = await RespuestaTarea.findOrCreate({
      where: { 
        tareaId, 
        usuarioId: user.id 
      },
      defaults: {
        respuestas: [],
        puntaje: 0
      }
    })

    // Verificar si la pregunta ya fue respondida
    const respuestasActuales = respuestaTarea.respuestas || []
    if (respuestasActuales[preguntaIndex] !== undefined) {
      return response.status(400).json({ 
        error: 'Esta pregunta ya fue respondida'
      })
    }

    // Actualizar respuestas
    respuestasActuales[preguntaIndex] = respuestaIndex
    const esCorrecta = tarea.preguntas[preguntaIndex].opciones[respuestaIndex].esCorrecta

    // Calcular puntaje
    const puntaje = respuestasActuales.reduce((total, resp, idx) => {
      if (resp !== undefined && tarea.preguntas[idx].opciones[resp].esCorrecta) {
        return total + 1
      }
      return total
    }, 0) / tarea.preguntas.length * 100

    // Guardar cambios
    await respuestaTarea.update({
      respuestas: respuestasActuales,
      puntaje
    })

    response.json({
      preguntaIndex,
      respuestaIndex,
      esCorrecta,
      puntaje,
      mensaje: esCorrecta ? '¡Correcto!' : 'Incorrecto'
    })

  } catch (error) {
    console.error('Error al procesar respuesta:', error)
    response.status(500).json({ 
      error: 'Error al procesar la respuesta',
      details: error.message 
    })
  }
})

// Ruta para enviar respuestas a una tarea
tareasRouter.post('/:id/respuestas', userExtractor, async (request, response) => {
  try {
    const { respuestas } = request.body
    const tareaId = request.params.id
    const user = request.user

    // Verificar si ya respondió
    const respuestaExistente = await RespuestaTarea.findOne({
      where: {
        tareaId,
        usuarioId: user.id
      }
    })

    if (respuestaExistente) {
      return response.status(400).json({ error: 'Ya has respondido esta tarea' })
    }

    const nuevaRespuesta = await RespuestaTarea.create({
      tareaId,
      usuarioId: user.id,
      respuestas
    })

    response.status(201).json(nuevaRespuesta)
  } catch (error) {
    console.error('Error al guardar respuesta:', error)
    response.status(500).json({ error: error.message })
  }
})

// Ruta para obtener respuestas de una tarea específica
tareasRouter.get('/:id/respuestas', userExtractor, async (request, response) => {
  try {
    const tareaId = request.params.id
    const user = request.user

    const respuestas = await RespuestaTarea.findAll({
      where: { tareaId },
      include: [{
        model: User,
        as: 'estudiante',
        attributes: ['username', 'name']
      }]
    })

    response.json(respuestas)
  } catch (error) {
    console.error('Error al obtener respuestas:', error)
    response.status(500).json({ error: error.message })
  }
})

module.exports = tareasRouter
