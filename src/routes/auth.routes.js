const express = require('express')
const { body } = require('express-validator')
const router = express.Router()
const authController = require('../controllers/auth.controller')
const { protect } = require('../middlewares/auth.middleware')
const { validate } = require('../middlewares/validation.middleware')

const registerValidation = [
  body('name').trim().notEmpty().withMessage('El nombre es requerido'),
  body('email').isEmail().withMessage('Email inválido'),
  body('password').isLength({ min: 6 }).withMessage('La contraseña debe tener al menos 6 caracteres'),
  validate
]

const loginValidation = [
  body('email').isEmail().withMessage('Email inválido'),
  body('password').notEmpty().withMessage('La contraseña es requerida'),
  validate
]

router.post('/register', registerValidation, authController.register)
router.post('/login', loginValidation, authController.login)
router.get('/me', protect, authController.getMe)
router.post('/logout', protect, authController.logout)

module.exports = router