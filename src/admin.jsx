
import { useEffect, useState } from 'react'
import {
  signInWithEmailAndPassword,
  onAuthStateChanged,
  signOut
} from 'firebase/auth'

import { auth } from './firebase'
import {
  getProducts,
  addProduct,
  editProduct,
  removeProduct,
  getOrders,
  updateOrderStatus
} from './data'

const CLOUD_NAME = 'fdskxp7c'
const UPLOAD_PRESET = 'Bazarwebsit'

const emptyForm = {
  name: '',
  price: '',
  old: '',
  category: '',
  image: '',
  tag: ''
}

export default function Admin() {
  const [user, setUser] = useState(null)
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [products, setProducts] = useState([])
  const [orders, setOrders] = useState([])
  const [loading, setLoading] = useState(true)
  const [uploading, setUploading] = useState(false)
  const [message, setMessage] = useState('')
  const [editingId, setEditingId] = useState(null)
  const [activeTab, setActiveTab] = useState('products')
  const [selectedFile, setSelectedFile] = useState(null)
  const [form, setForm] = useState(emptyForm)

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async currentUser => {
      setUser(currentUser)
      setLoading(false)

      if (currentUser) await loadData()
    })

    return () => unsubscribe()
  }, [])

  async function loadData() {
    const [p, o] = await Promise.all([
      getProducts(),
      getOrders()
    ])
    setProducts(p)
    setOrders(o)
  }

  async function handleLogin(e) {
    e.preventDefault()
    setMessage('')
    try {
      await signInWithEmailAndPassword(auth, email, password)
      setPassword('')
    } catch {
      setMessage('Login হয়নি। Email ও Password পরীক্ষা করো।')
    }
  }

  async function handleLogout() {
    await signOut(auth)
    setProducts([])
    setOrders([])
  }

  function handleChange(e) {
    setForm({ ...form, [e.target.name]: e.target.value })
  }

  function handleImageSelect(e) {
    const file = e.target.files?.[0]
    if (!file) return

    if (!file.type.startsWith('image/')) {
      setMessage('শুধু Image নির্বাচন করো।')
      return
    }

    if (file.size > 5 * 1024 * 1024) {
      setMessage('ছবির সাইজ ৫ MB-এর কম হতে হবে।')
      return
    }

    setSelectedFile(file)
    setMessage('')
  }

  async function uploadImage(file) {
    const data = new FormData()
    data.append('file', file)
    data.append('upload_preset', UPLOAD_PRESET)

    const response = await fetch(
      `https://api.cloudinary.com/v1_1/${CLOUD_NAME}/image/upload`,
      { method: 'POST', body: data }
    )

    const result = await response.json()

    if (!response.ok) {
      throw new Error(result.error?.message || 'Image upload failed')
    }

    return result.secure_url
  }

  async function handleProductSubmit(e) {
    e.preventDefault()
    setMessage('')

    if (!form.name.trim() || !form.price || !form.category.trim()) {
      setMessage('নাম, দাম ও Category পূরণ করো।')
      return
    }

    setUploading(true)

    try {
      let imageUrl = form.image.trim()

      if (selectedFile) {
        setMessage('ছবি আপলোড হচ্ছে...')
        imageUrl = await uploadImage(selectedFile)
      }

      const productData = {
        name: form.name.trim(),
        price: Number(form.price),
        old: Number(form.old) || 0,
        category: form.category.trim(),
        image: imageUrl,
        tag: form.tag.trim()
      }

      const result = editingId
        ? await editProduct(editingId, productData)
        : await addProduct(productData)

      if (!result.success) {
        throw new Error(result.error || 'Save failed')
      }

      setMessage(editingId ? 'Product Update হয়েছে!' : 'Product যোগ হয়েছে!')
      resetForm()
      await loadData()

    } catch (error) {
      setMessage('সমস্যা: ' + error.message)
    } finally {
      setUploading(false)
    }
  }

  function resetForm() {
    setForm(emptyForm)
    setSelectedFile(null)
    setEditingId(null)

    const input = document.getElementById('product-image')
    if (input) input.value = ''
  }

  function startEdit(product) {
    setEditingId(product.id)
    setForm({
      name: product.name || '',
      price: product.price || '',
      old: product.old || '',
      category: product.category || '',
      image: product.image || '',
      tag: product.tag || ''
    })
    setSelectedFile(null)
    setActiveTab('products')
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  async function handleDelete(id) {
    if (!window.confirm('Product Delete করতে চাও?')) return

    const result = await removeProduct(id)

    if (result.success) {
      setMessage('Product Delete হয়েছে।')
      await loadData()
    } else {
      setMessage('Delete হয়নি: ' + result.error)
    }
  }

  async function handleStatusChange(id, status) {
    setMessage('Status Update হচ্ছে...')

    const result = await updateOrderStatus(id, status)

    if (result.success) {
      setMessage('Order Status Update হয়েছে!')
      await loadData()
    } else {
      setMessage('Status Update হয়নি: ' + result.error)
    }
  }

  if (loading) {
    return <div style={styles.center}>Loading Admin Panel...</div>
  }

  if (!user) {
    return (
      <div style={styles.loginPage}>
        <form onSubmit={handleLogin} style={styles.loginBox}>
          <h1 style={{ color: '#f47b20' }}>BAZAR</h1>
          <h2>Admin Login</h2>

          <input
            style={styles.input}
            type="email"
            placeholder="Admin Email"
            value={email}
            onChange={e => setEmail(e.target.value)}
            required
          />

          <input
            style={styles.input}
            type="password"
            placeholder="Password"
            value={password}
            onChange={e => setPassword(e.target.value)}
            required
          />

          <button style={styles.primaryButton}>Login</button>
          {message && <p style={styles.error}>{message}</p>}
        </form>
      </div>
    )
  }

  return (
    <div style={styles.page}>
      <header style={styles.header}>
        <div>
          <h1 style={{ color: '#f47b20', margin: 0 }}>BAZAR Admin</h1>
          <small>{user.email}</small>
        </div>
        <button style={styles.logoutButton} onClick={handleLogout}>
          Logout
        </button>
      </header>

      <nav style={styles.nav}>
        <button
          style={activeTab === 'products' ? styles.activeTab : styles.tab}
          onClick={() => setActiveTab('products')}
        >
          Products ({products.length})
        </button>

        <button
          style={activeTab === 'orders' ? styles.activeTab : styles.tab}
          onClick={() => setActiveTab('orders')}
        >
          Orders ({orders.length})
        </button>
      </nav>

      {message && <p style={styles.message}>{message}</p>}

      {activeTab === 'products' && (
        <>
          <section style={styles.card}>
            <h2>{editingId ? 'Edit Product' : 'Add New Product'}</h2>

            <form onSubmit={handleProductSubmit}>
              <input
                style={styles.input}
                name="name"
                placeholder="Product Name"
                value={form.name}
                onChange={handleChange}
                required
              />

              <input
                style={styles.input}
                name="price"
                type="number"
                min="0"
                placeholder="Price"
                value={form.price}
                onChange={handleChange}
                required
              />

              <input
                style={styles.input}
                name="old"
                type="number"
                min="0"
                placeholder="Old Price"
                value={form.old}
                onChange={handleChange}
              />

              <input
                style={styles.input}
                name="category"
                placeholder="Category"
                value={form.category}
                onChange={handleChange}
                required
              />

              <label style={styles.label}>Product Image</label>

              <input
                id="product-image"
                style={styles.input}
                type="file"
                accept="image/*"
                onChange={handleImageSelect}
              />

              {selectedFile && (
                <p>{selectedFile.name}</p>
              )}

              {form.image && !selectedFile && (
                <img src={form.image} alt="Current" style={styles.preview}/>
              )}

              {selectedFile && (
                <img
                  src={URL.createObjectURL(selectedFile)}
                  alt="Preview"
                  style={styles.preview}
                />
              )}

              <input
                style={styles.input}
                name="tag"
                placeholder="Tag"
                value={form.tag}
                onChange={handleChange}
              />

              <button
                style={styles.primaryButton}
                disabled={uploading}
              >
                {uploading
                  ? 'Please wait...'
                  : editingId ? 'Update Product' : 'Add Product'}
              </button>

              {editingId && (
                <button
                  type="button"
                  style={styles.cancelButton}
                  onClick={resetForm}
                >
                  Cancel Edit
                </button>
              )}
            </form>
          </section>

          <h2>All Products</h2>

          {products.map(product => (
            <div key={product.id} style={styles.productRow}>
              {product.image && (
                <img
                  src={product.image}
                  alt={product.name}
                  style={styles.thumbnail}
                />
              )}

              <div style={{ flex: 1 }}>
                <strong>{product.name}</strong>
                <p>৳{product.price} · {product.category}</p>
              </div>

              <button style={styles.editButton} onClick={() => startEdit(product)}>
                Edit
              </button>

              <button style={styles.deleteButton} onClick={() => handleDelete(product.id)}>
                Delete
              </button>
            </div>
          ))}

          {products.length === 0 && <p>কোনো Product নেই।</p>}
        </>
      )}

      {activeTab === 'orders' && (
        <section>
          <h2>Customer Orders ({orders.length})</h2>

          {orders.length === 0 && <p>এখনো কোনো Order নেই।</p>}

          {orders.map(order => (
            <div key={order.id} style={styles.card}>
              <h3>{order.customerName || 'Customer'}</h3>
              <p>Phone: {order.phone || 'N/A'}</p>
              <p>Address: {order.address || 'N/A'}</p>
              <p>Total: ৳{order.total || 0}</p>
              <p>Order ID: {order.id}</p>

              {Array.isArray(order.items) && (
                <div>
                  <strong>Products:</strong>
                  {order.items.map((item, index) => (
                    <p key={index}>
                      {item.name || item.title || 'Product'} × {item.quantity || 1}
                    </p>
                  ))}
                </div>
              )}

              <label style={styles.label}>Order Status</label>

              <select
                style={styles.input}
                value={order.status || 'pending'}
                onChange={e => handleStatusChange(order.id, e.target.value)}
              >
                <option value="pending">Pending</option>
                <option value="confirmed">Confirmed</option>
                <option value="processing">Processing</option>
                <option value="shipped">Shipped</option>
                <option value="delivered">Delivered</option>
                <option value="cancelled">Cancelled</option>
              </select>
            </div>
          ))}
        </section>
      )}
    </div>
  )
}

const styles = {
  page: {
    minHeight: '100vh',
    background: '#f5f5f5',
    padding: 16,
    color: '#222',
    fontFamily: 'Arial, sans-serif'
  },
  center: { padding: 40, textAlign: 'center' },
  loginPage: {
    minHeight: '100vh',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    background: '#f5f5f5',
    padding: 20
  },
  loginBox: {
    background: '#fff',
    padding: 25,
    borderRadius: 12,
    width: '100%',
    maxWidth: 380,
    boxSizing: 'border-box',
    boxShadow: '0 4px 20px #0001'
  },
  header: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 10,
    flexWrap: 'wrap',
    marginBottom: 20
  },
  nav: { display: 'flex', gap: 10, marginBottom: 20 },
  tab: {
    padding: '12px 18px',
    border: '1px solid #ddd',
    borderRadius: 8,
    background: '#fff'
  },
  activeTab: {
    padding: '12px 18px',
    border: 'none',
    borderRadius: 8,
    background: '#f47b20',
    color: '#fff'
  },
  card: {
    background: '#fff',
    padding: 18,
    borderRadius: 10,
    marginBottom: 15,
    boxShadow: '0 2px 8px #0000000a'
  },
  input: {
    width: '100%',
    boxSizing: 'border-box',
    padding: 12,
    margin: '7px 0',
    border: '1px solid #ddd',
    borderRadius: 7,
    fontSize: 15,
    background: '#fff'
  },
  label: {
    display: 'block',
    marginTop: 12,
    fontWeight: 'bold'
  },
  preview: {
    display: 'block',
    width: 130,
    height: 130,
    objectFit: 'contain',
    background: '#eee',
    borderRadius: 8,
    margin: '10px 0'
  },
  primaryButton: {
    width: '100%',
    padding: 13,
    marginTop: 10,
    border: 'none',
    borderRadius: 7,
    background: '#f47b20',
    color: '#fff',
    fontWeight: 'bold'
  },
  logoutButton: {
    padding: '10px 16px',
    background: '#333',
    color: '#fff',
    border: 'none',
    borderRadius: 7
  },
  productRow: {
    display: 'flex',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 8,
    background: '#fff',
    padding: 12,
    borderRadius: 8,
    marginBottom: 10
  },
  thumbnail: {
    width: 55,
    height: 55,
    objectFit: 'cover',
    borderRadius: 7
  },
  editButton: {
    padding: '9px 13px',
    background: '#e8a12a',
    border: 'none',
    borderRadius: 6
  },
  deleteButton: {
    padding: '9px 13px',
    background: '#dc3545',
    color: '#fff',
    border: 'none',
    borderRadius: 6
  },
  cancelButton: {
    width: '100%',
    padding: 11,
    marginTop: 8,
    background: '#777',
    color: '#fff',
    border: 'none',
    borderRadius: 7
  },
  message: {
    padding: 10,
    background: '#fff3cd',
    borderRadius: 7,
    overflowWrap: 'anywhere'
  },
  error: { color: 'red', textAlign: 'center' }
}
