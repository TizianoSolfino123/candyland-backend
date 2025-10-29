const express = require('express');
const { body } = require('express-validator');
const router = express.Router();
const productsController = require('../controllers/products.controller');
const { protect, authorize } = require('../middlewares/auth.middleware');
const { validate } = require('../middlewares/validation.middleware');

// Validaciones
const productValidation = [
  body('name').trim().notEmpty().withMessage('El nombre es requerido'),
  body('description').trim().notEmpty().withMessage('La descripción es requerida'),
  body('price').isFloat({ min: 0 }).withMessage('El precio debe ser mayor a 0'),
  body('stock').isInt({ min: 0 }).withMessage('El stock debe ser mayor o igual a 0'),
  validate
];

// Rutas públicas
router.get('/', productsController.getProducts);
router.get('/:id', productsController.getProductById);

// Rutas protegidas (solo admin)
router.post('/', protect, authorize('admin'), productValidation, productsController.createProduct);
router.put('/:id', protect, authorize('admin'), productValidation, productsController.updateProduct);
router.delete('/:id', protect, authorize('admin'), productsController.deleteProduct);

module.exports = router;