const { sequelize } = require('../db');
const Blog = require('./blog');
const User = require('./user');
const Contact = require('./contact');
const Tarea = require('./tarea');
const Mensaje = require('./mensajes');
const RespuestaTarea = require('./respuestaTarea');

// Define associations with CASCADE delete
Blog.belongsTo(User, {
  foreignKey: 'userId',
  as: 'user',
  onDelete: 'CASCADE'
});

User.hasMany(Blog, {
  foreignKey: 'userId',
  as: 'blogs',
  onDelete: 'CASCADE',
  hooks: true
});

// Relaciones entre User y Tarea con CASCADE
Tarea.belongsTo(User, {
  foreignKey: 'creadorId',
  as: 'autor',
  onDelete: 'CASCADE'
});

User.hasMany(Tarea, {
  foreignKey: 'creadorId',
  as: 'tareasCreadas',
  onDelete: 'CASCADE',
  hooks: true
});

// Asociaciones de mensajes con CASCADE
Mensaje.belongsTo(User, {
  foreignKey: 'remitenteId',
  as: 'remitente',
  targetKey: 'id',
  onDelete: 'CASCADE'
});

Mensaje.belongsTo(User, {
  foreignKey: 'destinatarioId',
  as: 'destinatario',
  targetKey: 'id',
  onDelete: 'CASCADE'
});

User.hasMany(Mensaje, {
  foreignKey: 'remitenteId',
  as: 'mensajesEnviados',
  onDelete: 'CASCADE',
  hooks: true
});

User.hasMany(Mensaje, {
  foreignKey: 'destinatarioId',
  as: 'mensajesRecibidos',
  onDelete: 'CASCADE',
  hooks: true
});

// Relaciones para RespuestaTarea con CASCADE
User.hasMany(RespuestaTarea, {
  foreignKey: 'usuarioId',
  as: 'respuestasUsuario',
  onDelete: 'CASCADE',
  hooks: true
});

Tarea.hasMany(RespuestaTarea, {
  foreignKey: 'tareaId',
  as: 'respuestasTarea',
  onDelete: 'CASCADE',
  hooks: true
});

RespuestaTarea.belongsTo(User, {
  foreignKey: 'usuarioId',
  as: 'usuario',
  onDelete: 'CASCADE'
});

RespuestaTarea.belongsTo(Tarea, {
  foreignKey: 'tareaId',
  as: 'tarea',
  onDelete: 'CASCADE'
});

// Test database connection
const testConnection = async () => {
  try {
    await sequelize.authenticate();
    console.log('Database connection has been established successfully.');
  } catch (error) {
    console.error('Unable to connect to the database:', error);
    process.exit(1);
  }
};

// Sync all models
const syncModels = async () => {
  try {
    // Primero sincronizar modelos sin dependencias
    await User.sync({ alter: true });
    console.log('User model synchronized');
    
    // Luego sincronizar Tarea antes que RespuestaTarea
    await Tarea.sync({ alter: true });
    console.log('Tarea model synchronized');
    
    // Finalmente sincronizar los demás modelos
    await Promise.all([
      Blog.sync({ alter: true }),
      Contact.sync({ alter: true }),
      Mensaje.sync({ alter: true }),
      RespuestaTarea.sync({ alter: true })
    ]);
    
    console.log('All models synchronized successfully');
  } catch (error) {
    console.error('Error synchronizing models:', error);
    process.exit(1);
  }
};

module.exports = {
  sequelize,
  Blog,
  User,
  Contact,
  Tarea,
  Mensaje,
  RespuestaTarea,
  testConnection,
  syncModels
};