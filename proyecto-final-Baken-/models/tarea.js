const { DataTypes } = require('sequelize');
const { sequelize } = require('../db');

const Tarea = sequelize.define('Tarea', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
    titulo: {
    type: DataTypes.STRING,
    allowNull: false
  },
  descripcion: {
    type: DataTypes.TEXT,
    allowNull: false
  },
  fechaLimite: {
    type: DataTypes.DATE,
    allowNull: false
  },
  preguntas: {
    type: DataTypes.JSONB,
    allowNull: false
  },
  creadorId: {
    type: DataTypes.INTEGER,
    allowNull: false,
    references: {
      model: 'Users',
      key: 'id'
    }
  },
  completada: {
    type: DataTypes.BOOLEAN,
    defaultValue: false
  }
}, {
  tableName: 'Tareas', // Cambiado de 'tareas' a 'Tareas'
  timestamps: true
});

module.exports = Tarea;