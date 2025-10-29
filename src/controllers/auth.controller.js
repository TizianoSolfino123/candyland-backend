const jwt = require('jsonwebtoken')
const userService = require('../services/userService')

// Generar JWT
const generateToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRE || '7d'
  })
}

// @desc    Registrar usuario
// @route   POST /api/auth/register
// @access  Public
exports.register = async (req, res) => {
  try {
    const { name, email, password } = req.body
    
    const user = await userService.create({
      name,
      email,
      password
    })
    
    const token = generateToken(user.id)
    
    res.status(201).json({
      message: 'Usuario registrado exitosamente',
      token,
      user
    })
  } catch (error) {
    console.error('Error en register:', error)
    
    if (error.message === 'El email ya está registrado') {
      return res.status(400).json({ error: error.message })
    }
    
    res.status(500).json({ 
      error: 'Error al registrar usuario' 
    })
  }
}

// @desc    Login usuario
// @route   POST /api/auth/login
// @access  Public
exports.login = async (req, res) => {
  try {
    const { email, password } = req.body
    
    // Buscar usuario con password
    const user = await userService.findByEmail(email)
    
    if (!user) {
      return res.status(401).json({ 
        error: 'Credenciales inválidas' 
      })
    }
    
    // Verificar password
    const isPasswordValid = await userService.comparePassword(password, user.password)
    
    if (!isPasswordValid) {
      return res.status(401).json({ 
        error: 'Credenciales inválidas' 
      })
    }
    
    if (!user.isActive) {
      return res.status(401).json({ 
        error: 'Usuario inactivo' 
      })
    }
    
    const token = generateToken(user.id)
    
    // No devolver password
    const { password: _, ...userWithoutPassword } = user
    
    res.json({
      message: 'Login exitoso',
      token,
      user: userWithoutPassword
    })
  } catch (error) {
    console.error('Error en login:', error)
    res.status(500).json({ 
      error: 'Error al iniciar sesión' 
    })
  }
}

// @desc    Obtener usuario actual
// @route   GET /api/auth/me
// @access  Private
exports.getMe = async (req, res) => {
  try {
    const user = await userService.findById(req.user.id)
    res.json({ user })
  } catch (error) {
    console.error('Error en getMe:', error)
    res.status(500).json({ 
      error: 'Error al obtener usuario' 
    })
  }
}

// @desc    Logout usuario
// @route   POST /api/auth/logout
// @access  Private
exports.logout = async (req, res) => {
  res.json({ 
    message: 'Logout exitoso' 
  })
}