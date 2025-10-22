import React, { useState } from 'react'
import Login from '../components/Login'
import './css/Python-planet.css'

const PythonPlanet = () => {
  const [user, setUser] = useState(null)

  return (
    <div className="python-planet-container">
      <div className="login-section">
        <h2>Bienvenido a Python Planet</h2>
        <Login setUser={setUser} />
      </div>
    </div>
  )
}

export default PythonPlanet