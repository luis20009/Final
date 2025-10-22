import axios from 'axios'
import { BASE_URL } from './config'

const baseUrl = `${BASE_URL}/tareas`

let token = null

const setToken = newToken => {
  token = `Bearer ${newToken}`
}

const obtenerMisTareas = async () => {
  if (!token) {
    console.log('No hay token disponible')
    return []
  }

  const config = {
    headers: { Authorization: token }
  }

  try {
    console.log('Realizando petición con token:', token)
    const response = await axios.get(`${baseUrl}/mis-tareas`, config)
    console.log('Respuesta recibida:', response.data)

    // Filtrar tareas completadas antes de devolverlas
    return response.data.filter(tarea => !tarea.completada)
  } catch (error) {
    console.error('Error en obtenerMisTareas:', error.response?.data || error.message)
    throw error
  }
}

const obtenerTodas = async () => {
  if (!token) {
    throw new Error('No hay token disponible')
  }

  const config = {
    headers: { Authorization: token }
  }
  const response = await axios.get(baseUrl, config)
  return response.data
}

const crearTarea = async newObject => {
  if (!token) {
    throw new Error('No hay token disponible')
  }

  const config = {
    headers: { Authorization: token }
  }

  try {
    const response = await axios.post(baseUrl, newObject, config)
    return response.data
  } catch (error) {
    console.error('Error en crearTarea:', error)
    throw error
  }
}

const responderTarea = async (tareaId, preguntaIndex, respuestaIndex) => {
  if (!token) {
    throw new Error('No hay token disponible')
  }

  const config = {
    headers: { Authorization: token }
  }

  try {
    console.log('Enviando respuesta:', {
      tareaId,
      preguntaIndex,
      respuestaIndex
    })

    const response = await axios.post(
      `${baseUrl}/${tareaId}/responder`,
      {
        preguntaIndex,
        respuestaIndex
      },
      config
    )
    return response.data
  } catch (error) {
    console.error('Error al enviar respuesta:', error.response?.data || error.message)
    throw error
  }
}

const obtenerRespuestasPorTarea = async (tareaId) => {
  if (!token) {
    throw new Error('No hay token disponible')
  }

  const config = {
    headers: { Authorization: token }
  }

  try {
    const response = await axios.get(`${baseUrl}/${tareaId}/respuestas`, config)
    return response.data
  } catch (error) {
    console.error('Error al obtener respuestas:', error)
    throw error
  }
}

const obtenerMisRespuestas = async () => {
  if (!token) {
    throw new Error('No hay token disponible')
  }

  const config = {
    headers: { Authorization: token }
  }

  try {
    const response = await axios.get(`${baseUrl}/mis-respuestas`, config)
    return response.data
  } catch (error) {
    console.error('Error al obtener mis respuestas:', error)
    throw error
  }
}

export {
  obtenerTodas,
  obtenerMisTareas,
  crearTarea,
  responderTarea,
  setToken,
  obtenerRespuestasPorTarea,
  obtenerMisRespuestas
}