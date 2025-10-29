const productService = require('../services/productService');

// @desc    Obtener todos los productos
// @route   GET /api/products
// @access  Public
exports.getProducts = async (req, res) => {
  try {
    const result = await productService.getAll();
    res.json(result);
  } catch (error) {
    console.error('Error en getProducts:', error);
    res.status(500).json({ error: 'Error al obtener productos' });
  }
};

// @desc    Obtener producto por ID
// @route   GET /api/products/:id
// @access  Public
exports.getProductById = async (req, res) => {
  try {
    const product = await productService.findById(req.params.id);
    
    if (!product) {
      return res.status(404).json({ error: 'Producto no encontrado' });
    }
    
    res.json({ product });
  } catch (error) {
    console.error('Error en getProductById:', error);
    res.status(500).json({ error: 'Error al obtener producto' });
  }
};

// @desc    Crear producto
// @route   POST /api/products
// @access  Private/Admin
exports.createProduct = async (req, res) => {
  try {
    console.log('📦 Creando producto con datos:', req.body);
    
    const product = await productService.create(req.body);
    
    res.status(201).json({
      message: 'Producto creado exitosamente',
      product
    });
  } catch (error) {
    console.error('❌ Error en createProduct:', error);
    res.status(400).json({ 
      error: error.message || 'Error al crear producto' 
    });
  }
};

// @desc    Actualizar producto
// @route   PUT /api/products/:id
// @access  Private/Admin
exports.updateProduct = async (req, res) => {
  try {
    console.log('🔄 Actualizando producto:', req.params.id);
    console.log('📦 Datos:', req.body);
    
    const product = await productService.update(req.params.id, req.body);
    
    if (!product) {
      return res.status(404).json({ error: 'Producto no encontrado' });
    }
    
    res.json({
      message: 'Producto actualizado exitosamente',
      product
    });
  } catch (error) {
    console.error('Error en updateProduct:', error);
    res.status(500).json({ 
      error: error.message || 'Error al actualizar producto' 
    });
  }
};

// @desc    Eliminar producto (soft delete)
// @route   DELETE /api/products/:id
// @access  Private/Admin
exports.deleteProduct = async (req, res) => {
  try {
    console.log('🗑️ Eliminando producto:', req.params.id);
    
    await productService.delete(req.params.id);
    
    res.json({ message: 'Producto eliminado exitosamente' });
  } catch (error) {
    console.error('Error en deleteProduct:', error);
    res.status(500).json({ 
      error: error.message || 'Error al eliminar producto' 
    });
  }
};