
import { initializeApp } from 'firebase/app'
import { getAuth } from 'firebase/auth'
import { getFirestore } from 'firebase/firestore'
import { getStorage } from 'firebase/storage'

const firebaseConfig = {
  apiKey: "AIzaSyBS3bQQIEjsK45I3npqmXBkB_kYdeFwFLA",
  authDomain: "bazar-39a7b.firebaseapp.com",
  projectId: "bazar-39a7b",
  storageBucket: "bazar-39a7b.firebasestorage.app",
  messagingSenderId: "295582803358",
  appId: "1:295582803358:web:5cc2843a64f06db05fe28f"
}

const app = initializeApp(firebaseConfig)

export const auth = getAuth(app)
export const db = getFirestore(app)
export const storage = getStorage(app)

export default app
