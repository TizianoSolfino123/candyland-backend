const express = require('express')
const { body } = require('express-validator')
const router = express.Router()
const ordersController = require('../controllers/orders.controller')
const { protect, authorize } = require('../middlewares/auth.middleware')
const { validate } = require('../middlewares/validation.middleware')

const orderValidation = [
  body('items').isArray({ min: 1 }).withMessage('Debe incluir al menos un producto'),
  body('items.*.productId').notEmpty().withMessage('ID de producto requerido'),
  body('items.*.quantity').isInt({ min: 1 }).withMessage('Cantidad debe ser mayor a 0'),
  body('shippingAddress').notEmpty().withMessage('Dirección de envío requerida'),
  body('paymentMethod').isIn(['cash', 'card', 'transfer']).withMessage('Método de pago inválido'),
  validate
]

router.post('/', protect, orderValidation, ordersController.createOrder)
router.get('/my-orders', protect, ordersController.getMyOrders)
router.get('/', protect, authorize('admin'), ordersController.getAllOrders)
router.get('/:id', protect, ordersController.getOrderById)
router.patch('/:id/status', protect, authorize('admin'), ordersController.updateOrderStatus)
router.patch('/:id/cancel', protect, ordersController.cancelOrder)

module.exports = router