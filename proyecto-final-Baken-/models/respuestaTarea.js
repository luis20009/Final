const { DataTypes } = require('sequelize')
const { sequelize } = require('../db')

const RespuestaTarea = sequelize.define('RespuestaTarea', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  tareaId: {
    type: DataTypes.INTEGER,
    allowNull: false,
    references: {
      model: 'Tareas',
      key: 'id'
    }
  },
  usuarioId: {
    type: DataTypes.INTEGER,
    allowNull: false,
    references: {
      model: 'Users',
      key: 'id'
    }
  },
  respuestas: {
    type: DataTypes.JSONB,
    allowNull: false,
    defaultValue: []
  },
  puntaje: {
    type: DataTypes.FLOAT,
    allowNull: false,
    defaultValue: 0
  }
}, {
  tableName: 'RespuestaTareas',
  timestamps: true
})

module.exports = RespuestaTarea