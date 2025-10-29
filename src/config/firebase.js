const admin = require('firebase-admin')
const path = require('path')

// Inicializar Firebase Admin
const serviceAccount = require(path.join(__dirname, '../../', process.env.FIREBASE_CREDENTIALS_PATH))

admin.initializeApp({
  credential: admin.credential.cert(serviceAccount)
})

const db = admin.firestore()
const auth = admin.auth()

// Configurar Firestore
db.settings({ ignoreUndefinedProperties: true })

module.exports = { db, auth, admin }