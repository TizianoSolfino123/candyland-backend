const { db } = require('../config/firebase')
const bcrypt = require('bcryptjs')

const usersCollection = db.collection('users')

class UserService {
  // Crear usuario
  async create(userData) {
    const { email, password, name, role = 'user' } = userData
    
    // Verificar si el usuario existe
    const existingUser = await this.findByEmail(email)
    if (existingUser) {
      throw new Error('El email ya está registrado')
    }
    
    // Hash password
    const rounds = parseInt(process.env.BCRYPT_ROUNDS) || 10
    const hashedPassword = await bcrypt.hash(password, rounds)
    
    const newUser = {
      email,
      password: hashedPassword,
      name,
      role,
      isActive: true,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    }
    
    const docRef = await usersCollection.add(newUser)
    
    return {
      id: docRef.id,
      ...newUser,
      password: undefined // No devolver password
    }
  }
  
  // Buscar usuario por email
  async findByEmail(email) {
    const snapshot = await usersCollection
      .where('email', '==', email)
      .limit(1)
      .get()
    
    if (snapshot.empty) {
      return null
    }
    
    const doc = snapshot.docs[0]
    return {
      id: doc.id,
      ...doc.data()
    }
  }
  
  // Buscar usuario por ID
  async findById(id) {
    const doc = await usersCollection.doc(id).get()
    
    if (!doc.exists) {
      return null
    }
    
    return {
      id: doc.id,
      ...doc.data(),
      password: undefined // No devolver password
    }
  }
  
  // Comparar password
  async comparePassword(plainPassword, hashedPassword) {
    return await bcrypt.compare(plainPassword, hashedPassword)
  }
  
  // Actualizar usuario
  async update(id, updateData) {
    const docRef = usersCollection.doc(id)
    
    updateData.updatedAt = new Date().toISOString()
    
    await docRef.update(updateData)
    
    return this.findById(id)
  }
  
  // Eliminar usuario (soft delete)
  async delete(id) {
    await usersCollection.doc(id).update({
      isActive: false,
      updatedAt: new Date().toISOString()
    })
    
    return { message: 'Usuario eliminado' }
  }
}

module.exports = new UserService()