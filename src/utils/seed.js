const admin = require('firebase-admin')
require('dotenv').config()
require('../config/firebase')

const { db } = require('../config/firebase')
const bcrypt = require('bcryptjs')

const products = [
  {
    name: 'Fizz (unidad)',
    description: 'Caramelo fizz con sabor a frutas',
    price: 150,
    stock: 100,
    image: '/img/fizz.webp',
    isActive: true
  },
  {
    name: 'Bubbaloo (unidad)',
    description: 'Chicle con centro líquido',
    price: 180,
    stock: 150,
    image: '/img/chicle1.webp',
    isActive: true
  },
  {
    name: 'Palitos de la selva (unidad)',
    description: 'Paletas de diferentes sabores',
    price: 100,
    stock: 200,
    image: '/img/selva.webp',
    isActive: true
  },
  {
    name: 'Alfajor Fulbito (unidad)',
    description: 'Alfajor de chocolate con dulce de leche',
    price: 300,
    stock: 80,
    image: '/img/fulbito.webp',
    isActive: true
  },
  {
    name: 'Gomitas Mogul (unidad)',
    description: 'Gomitas de colores y sabores variados',
    price: 850,
    stock: 60,
    image: '/img/mogul.webp',
    isActive: true
  },
  {
    name: 'Pico Dulce (unidad)',
    description: 'Caramelo ácido en forma de pico',
    price: 275,
    stock: 120,
    image: '/img/picodulce1.webp',
    isActive: true
  },
  {
    name: 'Rocklets',
    description: 'Chocolates con confites de colores',
    price: 400,
    stock: 90,
    image: '/img/rocklets.webp',
    isActive: true
  },
  {
    name: 'Chupetín Gigante',
    description: 'Paleta gigante de diferentes sabores',
    price: 500,
    stock: 50,
    image: '/img/chupetin.webp',
    isActive: true
  },
  {
    name: 'Gomitas Ácidas',
    description: 'Gomitas con sabor ácido intenso',
    price: 600,
    stock: 70,
    image: '/img/gomitas-acidas.webp',
    isActive: true
  },
  {
    name: 'Chocolate Rhodesia',
    description: 'Barra de chocolate con leche',
    price: 350,
    stock: 85,
    image: '/img/rhodesia.webp',
    isActive: true
  }
]

async function seedDatabase() {
  try {
    console.log('🌱 Iniciando seed de la base de datos...')

    // ====== LIMPIAR PRODUCTOS ======
    const productsRef = db.collection('products')
    const productsSnapshot = await productsRef.get()
    
    if (!productsSnapshot.empty) {
      console.log('🗑️  Limpiando productos anteriores...')
      const batch = db.batch()
      productsSnapshot.docs.forEach(doc => {
        batch.delete(doc.ref)
      })
      await batch.commit()
    }

    // ====== CREAR PRODUCTOS ======
    console.log('📦 Creando productos...')
    for (const product of products) {
      await productsRef.add({
        ...product,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      })
    }
    console.log(`✅ ${products.length} productos creados`)

    // ====== LIMPIAR USUARIOS ======
    const usersRef = db.collection('users')
    const usersSnapshot = await usersRef.get()
    
    if (!usersSnapshot.empty) {
      console.log('🗑️  Limpiando usuarios anteriores...')
      const batch = db.batch()
      usersSnapshot.docs.forEach(doc => {
        batch.delete(doc.ref)
      })
      await batch.commit()
    }

    // ====== CREAR USUARIOS ======
    console.log('👤 Creando usuarios...')
    
    // Usuario Admin
    const hashedPasswordAdmin = await bcrypt.hash('admin123', 10)
    await usersRef.add({
      name: 'Admin Candyland',
      email: 'admin@candyland.com',
      password: hashedPasswordAdmin,
      role: 'admin',
      isActive: true,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    })
    console.log('✅ Usuario admin creado')
    console.log('   📧 Email: admin@candyland.com')
    console.log('   🔑 Password: admin123')

    // Usuario Demo
    const hashedPasswordUser = await bcrypt.hash('user123', 10)
    await usersRef.add({
      name: 'Usuario Demo',
      email: 'user@candyland.com',
      password: hashedPasswordUser,
      role: 'user',
      isActive: true,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    })
    console.log('✅ Usuario demo creado')
    console.log('   📧 Email: user@candyland.com')
    console.log('   🔑 Password: user123')

    // ====== RESUMEN ======
    console.log('\n🎉 ¡Base de datos poblada exitosamente!')
    console.log('\n📝 Resumen:')
    console.log(`   • ${products.length} productos`)
    console.log('   • 2 usuarios (1 admin, 1 user)')
    console.log('\n🚀 Inicia el servidor con: npm run dev')
    console.log('🌐 Luego abre: http://localhost:5173')
    console.log('🔐 Admin panel: http://localhost:5173/login')
    
    process.exit(0)
  } catch (error) {
    console.error('❌ Error poblando la base de datos:', error)
    process.exit(1)
  }
}

seedDatabase()