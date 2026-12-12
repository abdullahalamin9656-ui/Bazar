
import { useEffect, useState } from 'react'
import { signInWithEmailAndPassword, signOut, onAuthStateChanged } from 'firebase/auth'
import { auth } from './firebase'
import { getOrders } from './data'
import { LogIn, LogOut, RefreshCw, Package } from 'lucide-react'

export default function Admin() {
  const [user, setUser] = useState(null)
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [orders, setOrders] = useState([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    return onAuthStateChanged(auth, currentUser => {
      setUser(currentUser)
    })
  }, [])

  const loadOrders = async () => {
    setLoading(true)
    const result = await getOrders()
    setOrders(result)
    setLoading(false)
  }

  useEffect(() => {
    if (user) loadOrders()
  }, [user])

  const login = async (e) => {
    e.preventDefault()
    setError('')
    try {
      await signInWithEmailAndPassword(auth, email, password)
    } catch {
      setError('ইমেইল অথবা পাসওয়ার্ড সঠিক নয়।')
    }
  }

  const logout = () => signOut(auth)

  if (!user) {
    return (
      <div className="admin-login">
        <form onSubmit={login}>
          <h1>BAZAR Admin</h1>
          <p>অ্যাডমিন অ্যাকাউন্ট দিয়ে লগইন করুন</p>
          <input
            type="email"
            placeholder="Admin Email"
            value={email}
            onChange={e => setEmail(e.target.value)}
            required
          />
          <input
            type="password"
            placeholder="Password"
            value={password}
            onChange={e => setPassword(e.target.value)}
            required
          />
          {error && <p className="admin-error">{error}</p>}
          <button type="submit"><LogIn size={17} /> Login</button>
          <a href="/">← ওয়েবসাইটে ফিরে যান</a>
        </form>
      </div>
    )
  }

  return (
    <div className="admin-panel">
      <header className="admin-header">
        <h1>BAZAR <span>Admin</span></h1>
        <button onClick={logout}><LogOut size={17} /> Logout</button>
      </header>

      <main className="admin-content">
        <div className="admin-title">
          <div>
            <h2>অর্ডার ম্যানেজমেন্ট</h2>
            <p>আপনার কাস্টমারদের অর্ডার দেখুন</p>
          </div>
          <button onClick={loadOrders} disabled={loading}>
            <RefreshCw size={16} /> Refresh
          </button>
        </div>

        <div className="admin-stat">
          <Package size={25} />
          <div><small>মোট অর্ডার</small><h2>{orders.length}</h2></div>
        </div>

        {loading ? <p>Loading...</p> : orders.length === 0 ? (
          <p className="admin-empty">এখনো কোনো অর্ডার পাওয়া যায়নি।</p>
        ) : (
          <div className="orders-list">
            {orders.map(order => (
              <article className="order-card" key={order.id}>
                <h3>অর্ডার #{order.id.slice(0, 8)}</h3>
                <p>নাম: {order.customerName || 'তথ্য নেই'}</p>
                <p>ফোন: {order.phone || 'তথ্য নেই'}</p>
                <p>ঠিকানা: {order.address || 'তথ্য নেই'}</p>
                <p>মোট: ৳{order.total || 0}</p>
                <p>স্ট্যাটাস: {order.status || 'pending'}</p>
              </article>
            ))}
          </div>
        )}
      </main>
    </div>
  )
}
