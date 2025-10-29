const { db } = require('../config/firebase');

const productsCollection = db.collection('products');

class ProductService {
  // Crear producto
  async create(productData) {
    console.log('📦 Creando producto:', productData);
    
    const newProduct = {
      name: productData.name,
      description: productData.description,
      price: productData.price,
      stock: productData.stock,
      image: productData.image || '/img/default-product.webp',
      isActive: true,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };
    
    const docRef = await productsCollection.add(newProduct);
    
    return { 
      id: docRef.id, 
      ...newProduct 
    };
  }

  // Obtener todos los productos activos (sin filtros)
  async getAll() {
    const query = productsCollection
      .where('isActive', '==', true)
      .orderBy('createdAt', 'desc');

    const snapshot = await query.get();
    
    const products = snapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data()
    }));

    return {
      products,
      total: products.length
    };
  }

  // Obtener producto por ID
  async findById(id) {
    const doc = await productsCollection.doc(id).get();
    
    if (!doc.exists) {
      return null;
    }
    
    const product = {
      id: doc.id,
      ...doc.data()
    };
    
    // Solo devolver si está activo
    if (!product.isActive) {
      return null;
    }
    
    return product;
  }

  // Actualizar producto
  async update(id, updateData) {
    const docRef = productsCollection.doc(id);
    
    const dataToUpdate = {
      name: updateData.name,
      description: updateData.description,
      price: updateData.price,
      stock: updateData.stock,
      image: updateData.image,
      updatedAt: new Date().toISOString()
    };
    
    await docRef.update(dataToUpdate);
    
    return this.findById(id);
  }

  // Eliminar producto (desactivar permanentemente)
  async delete(id) {
    await productsCollection.doc(id).update({
      isActive: false,
      updatedAt: new Date().toISOString()
    });
    
    return { message: 'Producto eliminado' };
  }

  // Actualizar stock (para órdenes)
  async updateStock(id, quantity) {
    const product = await this.findById(id);
    
    if (!product) {
      throw new Error('Producto no encontrado');
    }
    
    const newStock = product.stock + quantity;
    
    if (newStock < 0) {
      throw new Error('Stock insuficiente');
    }
    
    await productsCollection.doc(id).update({
      stock: newStock,
      updatedAt: new Date().toISOString()
    });
    
    return this.findById(id);
  }
}

module.exports = new ProductService();