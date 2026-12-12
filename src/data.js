
import {
  collection,
  addDoc,
  getDocs,
  query,
  orderBy,
  serverTimestamp,
  updateDoc,
  deleteDoc,
  doc
} from 'firebase/firestore'

import { db } from './firebase'

// সব Product দেখা
export async function getProducts() {
  try {
    const snapshot = await getDocs(collection(db, 'products'))

    return snapshot.docs.map(item => ({
      id: item.id,
      ...item.data()
    }))
  } catch (error) {
    console.error('Product loading error:', error)
    return []
  }
}

// Product যোগ
export async function addProduct(productData) {
  try {
    const result = await addDoc(
      collection(db, 'products'),
      productData
    )

    return { success: true, id: result.id }
  } catch (error) {
    console.error(error)
    return { success: false, error: error.message }
  }
}

// Product Edit
export async function editProduct(id, productData) {
  try {
    await updateDoc(doc(db, 'products', id), productData)
    return { success: true }
  } catch (error) {
    console.error(error)
    return { success: false, error: error.message }
  }
}

// Product Delete
export async function removeProduct(id) {
  try {
    await deleteDoc(doc(db, 'products', id))
    return { success: true }
  } catch (error) {
    console.error(error)
    return { success: false, error: error.message }
  }
}

// নতুন Order তৈরি
export async function createOrder(orderData) {
  try {
    const result = await addDoc(collection(db, 'orders'), {
      ...orderData,
      status: 'pending',
      createdAt: serverTimestamp()
    })

    return {
      success: true,
      orderId: result.id
    }
  } catch (error) {
    console.error('Order creation error:', error)

    return {
      success: false,
      error: error.message
    }
  }
}

// সব Order দেখা
export async function getOrders() {
  try {
    const ordersQuery = query(
      collection(db, 'orders'),
      orderBy('createdAt', 'desc')
    )

    const snapshot = await getDocs(ordersQuery)

    return snapshot.docs.map(item => ({
      id: item.id,
      ...item.data()
    }))
  } catch (error) {
    console.error('Order loading error:', error)
    return []
  }
}

// Order Status পরিবর্তন
export async function updateOrderStatus(id, status) {
  try {
    await updateDoc(doc(db, 'orders', id), {
      status: status,
      updatedAt: serverTimestamp()
    })

    return { success: true }
  } catch (error) {
    console.error('Order status update error:', error)

    return {
      success: false,
      error: error.message
    }
  }
}
