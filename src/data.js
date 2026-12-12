
import {
  collection,
  addDoc,
  getDocs,
  query,
  orderBy,
  serverTimestamp
} from 'firebase/firestore'

import { db } from './firebase'

export async function getProducts() {
  try {
    const snapshot = await getDocs(collection(db, 'products'))

    return snapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data()
    }))
  } catch (error) {
    console.error('Product loading error:', error)
    return []
  }
}

export async function createOrder(orderData) {
  try {
    const docRef = await addDoc(collection(db, 'orders'), {
      ...orderData,
      status: 'pending',
      createdAt: serverTimestamp()
    })

    return {
      success: true,
      orderId: docRef.id
    }
  } catch (error) {
    console.error('Order creation error:', error)

    return {
      success: false,
      error: error.message
    }
  }
}

export async function getOrders() {
  try {
    const ordersQuery = query(
      collection(db, 'orders'),
      orderBy('createdAt', 'desc')
    )

    const snapshot = await getDocs(ordersQuery)

    return snapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data()
    }))
  } catch (error) {
    console.error('Order loading error:', error)
    return []
  }
}
