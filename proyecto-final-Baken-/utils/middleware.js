const logger = require('./logger')
const jwt = require('jsonwebtoken')
const { User } = require('../models')
const config = require('./config')

const requestLogger = (request, response, next) => {
  logger.info('Method:', request.method)
  logger.info('Path:  ', request.path)
  logger.info('Body:  ', request.body)
  logger.info('---')
  next()
}

const unknownEndpoint = (request, response) => {
  response.status(404).send({ error: 'unknown endpoint' })
}

const errorHandler = (error, request, response, next) => {
  logger.error(error.message)

  if (error.name === 'CastError') {
    return response.status(400).send({ error: 'malformatted id' })
  } else if (error.name === 'ValidationError') {
    return response.status(400).json({ error: error.message })
  } else if (error.name === 'MongoServerError' && error.message.includes('E11000 duplicate key error')) {
    return response.status(400).json({
      error: 'expected `username` to be unique'
    })
  } else if (error.name === 'JsonWebTokenError') {
    return response.status(401).json({
      error: 'invalid token'
    })
  } else if (error.name === 'TokenExpiredError') {
    return response.status(401).json({
      error: 'token expired'
    })
  } else if (error.name === 'SequelizeValidationError') {
    return response.status(400).json({ error: error.message });
  }

  next(error)
}

const tokenExtractor = (request, response, next) => {
  const authorization = request.get('authorization')
  if (authorization && authorization.startsWith('Bearer ')) {
    request.token = authorization.replace('Bearer ', '')
  } else {
    request.token = null
  }
  next()
}

const userExtractor = async (request, response, next) => {
  try {
    const authorization = request.get('authorization')
    if (!authorization || !authorization.toLowerCase().startsWith('bearer ')) {
      return response.status(401).json({ error: 'token missing' })
    }

    const token = authorization.replace('Bearer ', '')
    
    // Asegúrate de que config.SECRET está definido
    if (!config.SECRET) {
      console.error('SECRET no está definido en la configuración')
      return response.status(500).json({ error: 'Error de configuración del servidor' })
    }

    try {
      const decodedToken = jwt.verify(token, config.SECRET)
      const user = await User.findOne({ where: { id: decodedToken.id } })
      
      if (!user) {
        return response.status(401).json({ error: 'usuario no encontrado' })
      }

      request.user = user
      next()
    } catch (error) {
      console.error('Error al verificar token:', error)
      return response.status(401).json({ error: 'token inválido' })
    }

  } catch (error) {
    console.error('Error en userExtractor:', error)
    next(error)
  }
}

module.exports = {
  requestLogger,
  unknownEndpoint,
  errorHandler,
  tokenExtractor,
  userExtractor
}
