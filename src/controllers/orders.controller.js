const orderService = require('../services/orderService')
const productService = require('../services/productService')

// @desc    Crear orden
// @route   POST /api/orders
// @access  Private
exports.createOrder = async (req, res) => {
  try {
    const { items, shippingAddress, paymentMethod } = req.body
    const userId = req.user.id
    
    // Validar y calcular total
    let total = 0
    const orderItems = []
    
    for (const item of items) {
      const product = await productService.findById(item.productId)
      
      if (!product) {
        return res.status(404).json({
          error: `Producto ${item.productId} no encontrado`
        })
      }
      
      if (product.stock < item.quantity) {
        return res.status(400).json({
          error: `Stock insuficiente para ${product.name}`
        })
      }
      
      const itemTotal = product.price * item.quantity
      total += itemTotal
      
      orderItems.push({
        productId: product.id,
        productName: product.name,
        quantity: item.quantity,
        price: product.price,
        subtotal: itemTotal
      })
      
      // Actualizar stock
      await productService.updateStock(product.id, -item.quantity)
    }
    
    const order = await orderService.create({
      userId,
      items: orderItems,
      total,
      shippingAddress,
      paymentMethod
    })
    
    res.status(201).json({
      message: 'Orden creada exitosamente',
      order
    })
  } catch (error) {
    console.error('Error en createOrder:', error)
    res.status(500).json({
      error: 'Error al crear orden'
    })
  }
}

// @desc    Obtener órdenes del usuario
// @route   GET /api/orders/my-orders
// @access  Private
exports.getMyOrders = async (req, res) => {
  try {
    const orders = await orderService.getUserOrders(req.user.id)
    res.json({ orders })
  } catch (error) {
    console.error('Error en getMyOrders:', error)
    res.status(500).json({
      error: 'Error al obtener órdenes'
    })
  }
}

// @desc    Obtener todas las órdenes
// @route   GET /api/orders
// @access  Private/Admin
exports.getAllOrders = async (req, res) => {
  try {
    const { status, page, limit } = req.query
    const orders = await orderService.getAll({ status, page, limit })
    res.json({ orders })
  } catch (error) {
    console.error('Error en getAllOrders:', error)
    res.status(500).json({
      error: 'Error al obtener órdenes'
    })
  }
}

// @desc    Obtener orden por ID
// @route   GET /api/orders/:id
// @access  Private
exports.getOrderById = async (req, res) => {
  try {
    const order = await orderService.findById(req.params.id)
    
    if (!order) {
      return res.status(404).json({
        error: 'Orden no encontrada'
      })
    }
    
    // Verificar que el usuario sea dueño o admin
    if (order.userId !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({
        error: 'No autorizado'
      })
    }
    
    res.json({ order })
  } catch (error) {
    console.error('Error en getOrderById:', error)
    res.status(500).json({
      error: 'Error al obtener orden'
    })
  }
}

// @desc    Actualizar estado de orden
// @route   PATCH /api/orders/:id/status
// @access  Private/Admin
exports.updateOrderStatus = async (req, res) => {
  try {
    const { status } = req.body
    
    const order = await orderService.updateStatus(req.params.id, status)
    
    res.json({
      message: 'Estado actualizado',
      order
    })
  } catch (error) {
    console.error('Error en updateOrderStatus:', error)
    res.status(500).json({
      error: 'Error al actualizar estado'
    })
  }
}

// @desc    Cancelar orden
// @route   PATCH /api/orders/:id/cancel
// @access  Private
exports.cancelOrder = async (req, res) => {
  try {
    const order = await orderService.cancel(
      req.params.id,
      req.user.id,
      req.user.role
    )
    
    res.json({
      message: 'Orden cancelada',
      order
    })
  } catch (error) {
    console.error('Error en cancelOrder:', error)
    
    if (error.message.includes('No autorizado') || error.message.includes('No se puede cancelar')) {
      return res.status(400).json({ error: error.message })
    }
    
    res.status(500).json({
      error: 'Error al cancelar orden'
    })
  }
}