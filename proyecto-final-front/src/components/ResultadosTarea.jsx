import React from 'react'

const ResultadosTarea = ({ tarea }) => {
  if (!tarea || !tarea.respuestas) return null

  return (
    <div className="resultados-container">
      <h2>Resultados de la tarea: {tarea.titulo}</h2>
      {tarea.respuestas.map((respuesta, index) => (
        <div key={index} className="respuesta-usuario">
          <h3>Usuario: {respuesta.nombre}</h3>
          <p>Fecha: {new Date(respuesta.fechaEnvio).toLocaleString()}</p>
          <p className="nota-final">Nota Final: {respuesta.nota}/5.0</p>
          <div className="respuestas-lista">
            {respuesta.respuestasUsuario.map((resp, idx) => (
              <div key={idx} className={`respuesta-item ${resp.correcta ? 'correcta' : 'incorrecta'}`}>
                <p><strong>Pregunta {idx + 1}:</strong></p>
                <p>{resp.respuesta}</p>
                <span className="estado">{resp.correcta ? '✓' : '✗'}</span>
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
  )
}

export default ResultadosTarea