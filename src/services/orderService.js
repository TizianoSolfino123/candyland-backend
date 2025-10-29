const { db } = require('../config/firebase')

const ordersCollection = db.collection('orders')

class OrderService {
  // Crear orden
  async create(orderData) {
    const newOrder = {
      ...orderData,
      status: 'pending',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    }
    
    const docRef = await ordersCollection.add(newOrder)
    
    return {
      id: docRef.id,
      ...newOrder
    }
  }
  
  // Obtener órdenes de un usuario
  async getUserOrders(userId) {
    const snapshot = await ordersCollection
      .where('userId', '==', userId)
      .orderBy('createdAt', 'desc')
      .get()
    
    return snapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data()
    }))
  }
  
  // Obtener todas las órdenes (admin)
  async getAll(filters = {}) {
    const { status, limit = 10, page = 1 } = filters
    
    let query = ordersCollection
    
    if (status) {
      query = query.where('status', '==', status)
    }
    
    query = query.orderBy('createdAt', 'desc')
    
    const offset = (page - 1) * limit
    query = query.limit(parseInt(limit)).offset(offset)
    
    const snapshot = await query.get()
    
    const orders = snapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data()
    }))
    
    return orders
  }
  
  // Obtener orden por ID
  async findById(id) {
    const doc = await ordersCollection.doc(id).get()
    
    if (!doc.exists) {
      return null
    }
    
    return {
      id: doc.id,
      ...doc.data()
    }
  }
  
  // Actualizar estado de orden
  async updateStatus(id, status) {
    await ordersCollection.doc(id).update({
      status,
      updatedAt: new Date().toISOString()
    })
    
    return this.findById(id)
  }
  
  // Cancelar orden
  async cancel(id, userId, userRole) {
    const order = await this.findById(id)
    
    if (!order) {
      throw new Error('Orden no encontrada')
    }
    
    // Solo el usuario o admin pueden cancelar
    if (order.userId !== userId && userRole !== 'admin') {
      throw new Error('No autorizado')
    }
    
    if (order.status === 'completed' || order.status === 'cancelled') {
      throw new Error('No se puede cancelar esta orden')
    }
    
    return this.updateStatus(id, 'cancelled')
  }
}

module.exports = new OrderService()