const admin = require('firebase-admin')

let serviceAccount;

// Determinar si estamos en producción o desarrollo
if (process.env.FIREBASE_CONFIG) {
  // Producción: desde variable de entorno
  try {
    console.log('🔥 Inicializando Firebase desde variable de entorno')
    serviceAccount = JSON.parse(process.env.FIREBASE_CONFIG)
  } catch (error) {
    console.error('❌ Error parseando FIREBASE_CONFIG:', error.message)
    throw new Error('FIREBASE_CONFIG inválido. Verifica que sea un JSON válido.')
  }
} else {
  // Desarrollo: desde archivo local
  try {
    console.log('🔥 Inicializando Firebase desde archivo local')
    const path = require('path')
    const credentialsPath = path.join(__dirname, '../../config/firebase-credentials.json')
    
    // Verificar si el archivo existe
    const fs = require('fs')
    if (!fs.existsSync(credentialsPath)) {
      throw new Error(`No se encontró el archivo de credenciales en: ${credentialsPath}`)
    }
    
    serviceAccount = require(credentialsPath)
  } catch (error) {
    console.error('❌ Error cargando credenciales locales:', error.message)
    throw error
  }
}

// Inicializar Firebase Admin
try {
  admin.initializeApp({
    credential: admin.credential.cert(serviceAccount)
  })
  
  console.log('✅ Firebase Admin inicializado correctamente')
} catch (error) {
  console.error('❌ Error inicializando Firebase Admin:', error.message)
  throw error
}

const db = admin.firestore()
const auth = admin.auth()

// Configurar Firestore
db.settings({ ignoreUndefinedProperties: true })

module.exports = { db, auth, admin }