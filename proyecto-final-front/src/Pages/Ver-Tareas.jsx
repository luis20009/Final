import { useState, useEffect } from "react"
import { obtenerMisTareas, setToken, responderTarea } from "../services/tareasService"
import Menu from '../components/Menu'
import ResultadosTarea from '../components/ResultadosTarea'

const VerTareas = ({ user }) => {
  const [tareas, setTareas] = useState([])
  const [respuestas, setRespuestas] = useState({})
  const [mensajes, setMensajes] = useState({})
  const [mensaje, setMensaje] = useState(null)

  useEffect(() => {
    const cargarTareas = async () => {
      try {
        const tareasData = await obtenerMisTareas()
        
        // Filtrar tareas no completadas
        const tareasPendientes = tareasData.filter(tarea => {
          // Si no hay respuestas del usuario, la tarea está pendiente
          if (!tarea.respuestasUsuario || !Array.isArray(tarea.respuestasUsuario)) {
            return true;
          }
          
          // Una tarea está pendiente si tiene al menos una pregunta sin responder
          const preguntasSinResponder = tarea.preguntas.filter((_, index) => {
            return tarea.respuestasUsuario[index] === null || 
                   tarea.respuestasUsuario[index] === undefined;
          });

          // Si todas las preguntas están respondidas, no mostrar la tarea
          return preguntasSinResponder.length > 0;
        });

        console.log('Tareas pendientes:', tareasPendientes.length);
        console.log('Tareas filtradas:', tareasPendientes);

        // Solo actualizar el estado si hay cambios
        if (JSON.stringify(tareas) !== JSON.stringify(tareasPendientes)) {
          setTareas(tareasPendientes);
        }

        // Actualizar mensaje según el estado
        if (tareasPendientes.length === 0) {
          setMensaje('¡No tienes tareas pendientes! 🎉');
        } else {
          setMensaje(`Tienes ${tareasPendientes.length} tarea(s) pendiente(s)`);
        }

      } catch (error) {
        console.error('Error al cargar tareas:', error);
        setMensaje('Error al cargar las tareas');
      }
    };

    // Ejecutar solo si el usuario es estudiante
    if (user?.token && user?.Rol === 'usuario') {
      cargarTareas();
    }
  }, [user?.token])

  const handleResponderPregunta = async (tareaId, preguntaIndex, respuestaIndex) => {
    try {
      // Mostrar mensaje de espera
      setMensajes(prev => ({
        ...prev,
        [`${tareaId}-${preguntaIndex}`]: 'Enviando respuesta...'
      }))

      const resultado = await responderTarea(tareaId, preguntaIndex, respuestaIndex)
      
      // Actualizar estado con la respuesta
      setRespuestas(prev => ({
        ...prev,
        [`${tareaId}-${preguntaIndex}`]: {
          respuestaIndex,
          esCorrecta: resultado.esCorrecta,
          puntaje: resultado.puntaje
        }
      }))

      // Mostrar mensaje de resultado
      setMensajes(prev => ({
        ...prev,
        [`${tareaId}-${preguntaIndex}`]: `${resultado.mensaje} (Puntaje actual: ${resultado.puntaje.toFixed(1)}%)`
      }))

    } catch (error) {
      console.error('Error al responder:', error)
      setMensajes(prev => ({
        ...prev,
        [`${tareaId}-${preguntaIndex}`]: error.response?.data?.error || 'Error al enviar la respuesta'
      }))
    }
  }

  return (
    <div className="ver-tareas-container">
      <Menu user={user} />
      <h2>Mis Tareas Asignadas</h2>
      {mensaje && (
        <p className={`mensaje ${mensaje.includes("Error") ? "error" : "success"}`}>
          {mensaje}
        </p>
      )}

      {user?.Rol === 'usuario' ? (
        tareas.length === 0 ? (
          <p className="sin-tareas">🎉 ¡Todas tus tareas están completadas!</p>
        ) : (
          <ul className="tareas-lista">
            {tareas.map(tarea => (
              <li key={tarea.id} className="tarea-card">
                <div className="tarea-header">
                  <h3>{tarea.titulo}</h3>
                  <span className="estado pendiente">Pendiente</span>
                </div>
                <p className="descripcion">{tarea.descripcion}</p>
                <p className="fecha">Fecha límite: {new Date(tarea.fechaLimite).toLocaleDateString()}</p>
                <p className="profesor">Asignado por: {tarea.nombreCreador}</p>

                <div className="preguntas-container">
                  {tarea.preguntas?.map((pregunta, preguntaIndex) => {
                    const respuestaKey = `${tarea.id}-${preguntaIndex}`
                    const respuestaActual = respuestas[respuestaKey]
                    const yaRespondida = respuestaActual !== undefined

                    return (
                      <div key={preguntaIndex} className="pregunta-item">
                        <h4>Pregunta {preguntaIndex + 1}: {pregunta.pregunta}</h4>
                        <div className="opciones-lista">
                          {pregunta.opciones.map((opcion, opcionIndex) => {
                            const esRespuestaSeleccionada = respuestaActual?.respuestaIndex === opcionIndex

                            return (
                              <button
                                key={opcionIndex}
                                onClick={() => handleResponderPregunta(tarea.id, preguntaIndex, opcionIndex)}
                                disabled={yaRespondida}
                                className={`opcion-btn ${yaRespondida ? 'respondida' : ''} ${
                                  esRespuestaSeleccionada 
                                    ? (respuestaActual.esCorrecta ? 'correcta' : 'incorrecta')
                                    : ''
                                }`}
                              >
                                {opcion.texto}
                              </button>
                            )
                          })}
                        </div>
                        {mensajes[respuestaKey] && (
                          <p className={`mensaje ${
                            respuestaActual?.esCorrecta ? 'correcto' : 'incorrecto'
                          }`}>
                            {mensajes[respuestaKey]}
                          </p>
                        )}
                      </div>
                    )
                  })}
                </div>
                
                {tarea.puntajeUsuario !== null && (
                  <div className="puntaje-container">
                    <p>Tu puntaje: {tarea.puntajeUsuario.toFixed(1)}%</p>
                  </div>
                )}
              </li>
            ))}
          </ul>
        )
      ) : (
        <p className="no-permisos">No tienes permisos para ver las tareas</p>
      )}
    </div>
  )

}
export default VerTareas
