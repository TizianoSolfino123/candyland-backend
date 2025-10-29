const jwt = require('jsonwebtoken')
const userService = require('../services/userService')

exports.protect = async (req, res, next) => {
  try {
    let token
    
    // Obtener token del header
    if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
      token = req.headers.authorization.split(' ')[1]
    }
    
    if (!token) {
      return res.status(401).json({ 
        error: 'No autorizado - Token no proporcionado' 
      })
    }
    
    // Verificar token
    const decoded = jwt.verify(token, process.env.JWT_SECRET)
    
    // Buscar usuario
    const user = await userService.findById(decoded.id)
    
    if (!user) {
      return res.status(401).json({ 
        error: 'Usuario no encontrado' 
      })
    }
    
    if (!user.isActive) {
      return res.status(401).json({ 
        error: 'Usuario inactivo' 
      })
    }
    
    req.user = user
    next()
  } catch (error) {
    console.error('Error en auth middleware:', error)
    return res.status(401).json({ 
      error: 'Token inválido o expirado' 
    })
  }
}

exports.authorize = (...roles) => {
  return (req, res, next) => {
    if (!roles.includes(req.user.role)) {
      return res.status(403).json({
        error: 'No tienes permisos para realizar esta acción'
      })
    }
    next()
  }
}