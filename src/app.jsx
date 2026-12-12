
import { useState, useEffect } from 'react'
import Admin from './admin.jsx'
import { getProducts, createOrder } from './data'
import {
  ShoppingCart, Search, Menu, X, Plus, Minus,
  Trash2, ShoppingBag, MessageCircle, ChevronRight,
  Star, Truck, ShieldCheck, Headphones
} from 'lucide-react'

const demoProducts = [
  { id: 1, name: 'খাঁটি খেজুরের গুড়', price: 350, old: 400, category: 'খেজুরের গুড়', emoji: '🍯', tag: 'জনপ্রিয়' },
  { id: 2, name: 'খেজুরের পাটালি', price: 280, old: 320, category: 'খেজুরের পাটালি', emoji: '🍬', tag: 'বিশেষ অফার' },
  { id: 3, name: 'প্রাকৃতিক মধু', price: 550, old: 650, category: 'মধু', emoji: '🍯', tag: 'খাঁটি' },
  { id: 4, name: 'ঘানিভাঙা সরিষার তেল', price: 300, old: 350, category: 'সরিষার তেল', emoji: '🫙', tag: 'জনপ্রিয়' },
  { id: 5, name: 'কালোজিরা', price: 180, old: 220, category: 'কালোজিরা', emoji: '🌿', tag: 'নতুন' },
  { id: 6, name: 'দেশি চাল', price: 750, old: 800, category: 'চাল', emoji: '🌾', tag: 'দেশি পণ্য' },
  { id: 7, name: 'তাজা আম', price: 200, old: 250, category: 'ফলমূল', emoji: '🥭', tag: 'মৌসুমি' },
  { id: 8, name: 'তাজা খেজুর', price: 450, old: 500, category: 'খেজুরের গুড়', emoji: '🌴', tag: 'জনপ্রিয়' }
]

const categories = [
  'সব পণ্য', 'খেজুরের গুড়', 'খেজুরের পাটালি',
  'মধু', 'সরিষার তেল', 'কালোজিরা', 'চাল', 'ফলমূল'
]

export default function App() {
  if (window.location.hash === '#/admin') {
    return <Admin />
  }

  const [products, setProducts] = useState(demoProducts)
  const [category, setCategory] = useState('সব পণ্য')
  const [search, setSearch] = useState('')
  const [cart, setCart] = useState([])
  const [cartOpen, setCartOpen] = useState(false)
  const [menuOpen, setMenuOpen] = useState(false)
  const [loading, setLoading] = useState(true)

  const [checkoutOpen, setCheckoutOpen] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [successOrder, setSuccessOrder] = useState('')

  const [customer, setCustomer] = useState({
    customerName: '',
    phone: '',
    address: ''
  })

  useEffect(() => {
    async function loadProducts() {
      try {
        const firebaseProducts = await getProducts()
        if (firebaseProducts.length > 0) {
          setProducts(firebaseProducts)
        }
      } catch (error) {
        console.error(error)
      } finally {
        setLoading(false)
      }
    }

    loadProducts()
  }, [])

  const filtered = products.filter(product =>
    (category === 'সব পণ্য' || product.category === category) &&
    (product.name || '').toLowerCase().includes(search.toLowerCase())
  )

  const addToCart = product => {
    setCart(old => {
      const found = old.find(item => item.id === product.id)

      return found
        ? old.map(item =>
            item.id === product.id
              ? { ...item, qty: item.qty + 1 }
              : item
          )
        : [...old, { ...product, qty: 1 }]
    })
  }

  const changeQty = (id, amount) => {
    setCart(old =>
      old.map(item =>
        item.id === id
          ? { ...item, qty: item.qty + amount }
          : item
      ).filter(item => item.qty > 0)
    )
  }

  const total = cart.reduce(
    (sum, item) => sum + Number(item.price || 0) * item.qty,
    0
  )

  const buyNow = product => {
    setCart([{ ...product, qty: 1 }])
    setCheckoutOpen(false)
    setSuccessOrder('')
    setCartOpen(true)
  }

  async function placeOrder(e) {
    e.preventDefault()

    if (!cart.length) return

    const phone = customer.phone.replace(/[\s-]/g, '')

    if (!/^(\+?88)?01[3-9]\d{8}$/.test(phone)) {
      alert('সঠিক বাংলাদেশি মোবাইল নম্বর দিন।')
      return
    }

    setSubmitting(true)

    try {
      const orderData = {
        customerName: customer.customerName.trim(),
        phone: customer.phone.trim(),
        address: customer.address.trim(),
        total: total,
        items: cart.map(item => ({
          id: String(item.id),
          name: item.name,
          price: Number(item.price),
          quantity: item.qty
        }))
      }

      const result = await createOrder(orderData)

      if (!result.success) {
        throw new Error(result.error || 'Order failed')
      }

      setSuccessOrder(result.orderId)
      setCart([])
      setCheckoutOpen(false)
      setCustomer({
        customerName: '',
        phone: '',
        address: ''
      })

    } catch (error) {
      alert('অর্ডার করা যায়নি: ' + error.message)
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="app">

      <div className="topbar">
        🚚 সারা বাংলাদেশে হোম ডেলিভারি | বিশ্বস্ত দেশি পণ্যের ঠিকানা
      </div>

      <header className="header">

        <button
          className="icon-btn mobile-menu"
          onClick={() => setMenuOpen(!menuOpen)}
        >
          {menuOpen ? <X /> : <Menu />}
        </button>

        <a className="logo" href="#">
          <span>BA</span>ZAR<span className="logo-dot">.</span>
        </a>

        <nav className={menuOpen ? 'nav open' : 'nav'}>
          <a href="#" onClick={() => setMenuOpen(false)}>হোম</a>
          <a href="#products" onClick={() => setMenuOpen(false)}>সকল পণ্য</a>
          <a href="#about" onClick={() => setMenuOpen(false)}>আমাদের সম্পর্কে</a>
          <a href="#contact" onClick={() => setMenuOpen(false)}>যোগাযোগ</a>
        </nav>

        <div className="header-actions">
          <button
            className="icon-btn cart-button"
            onClick={() => {
              setSuccessOrder('')
              setCartOpen(true)
            }}
          >
            <ShoppingCart />
            <span>কার্ট</span>
            <b>{cart.reduce((s, i) => s + i.qty, 0)}</b>
          </button>
        </div>

      </header>

      <main>

        <section className="hero">
          <div className="hero-content">

            <span className="eyebrow">
              🌿 বাংলাদেশের নিজস্ব স্বাদ
            </span>

            <h1>
              প্রকৃতির খাঁটি স্বাদ
              <br />
              <span>এখন আপনার ঘরে</span>
            </h1>

            <p>
              বিশ্বস্ত উৎস থেকে সংগ্রহ করা খাঁটি দেশি খাবার
              ও প্রাকৃতিক পণ্য পৌঁছে দিচ্ছি আপনার দোরগোড়ায়।
            </p>

            <a className="hero-btn" href="#products">
              এখনই কেনাকাটা করুন <ChevronRight size={19} />
            </a>

            <div className="hero-points">
              <span>✓ খাঁটি পণ্য</span>
              <span>✓ নিরাপদ ডেলিভারি</span>
            </div>

          </div>

          <div className="hero-art">
            <div className="hero-circle">
              <div className="food-emoji">🥭</div>
              <div className="food-emoji second">🍯</div>
              <div className="food-emoji third">🌾</div>
            </div>
            <div className="hero-sticker">
              ১০০%
              <br />
              বিশ্বস্ত
            </div>
          </div>
        </section>

        <section className="benefits">
          <div>
            <Truck />
            <span>
              <b>দ্রুত ডেলিভারি</b>
              <small>সারা বাংলাদেশে</small>
            </span>
          </div>

          <div>
            <ShieldCheck />
            <span>
              <b>খাঁটি পণ্য</b>
              <small>বিশ্বস্ত উৎস থেকে</small>
            </span>
          </div>

          <div>
            <Headphones />
            <span>
              <b>কাস্টমার সাপোর্ট</b>
              <small>আমরা আছি পাশে</small>
            </span>
          </div>
        </section>

        <section className="products-section" id="products">

          <div className="section-heading">
            <div>
              <span className="eyebrow">আমাদের সংগ্রহ</span>
              <h2>জনপ্রিয় পণ্যসমূহ</h2>
              <p>আপনার পছন্দের দেশি পণ্য বেছে নিন</p>
            </div>

            <div className="search-box">
              <Search size={19} />
              <input
                value={search}
                onChange={e => setSearch(e.target.value)}
                placeholder="পণ্য খুঁজুন..."
              />
            </div>
          </div>

          <div className="categories">
            {categories.map(c => (
              <button
                key={c}
                className={category === c ? 'category active' : 'category'}
                onClick={() => setCategory(c)}
              >
                {c}
              </button>
            ))}
          </div>

          <div className="product-grid">

            {loading && <p className="empty">পণ্য লোড হচ্ছে...</p>}

            {!loading && filtered.map(product => (
              <article className="product-card" key={product.id}>

                <div className="product-image">

                  <span className="product-tag">
                    {product.tag || 'BAZAR'}
                  </span>

                  {product.image ? (
                    <img
                      src={product.image}
                      alt={product.name}
                      className="product-photo"
                    />
                  ) : (
                    <span className="product-emoji">
                      {product.emoji || '🛍️'}
                    </span>
                  )}

                  <button
                    className="quick-add"
                    onClick={() => addToCart(product)}
                  >
                    <Plus />
                  </button>

                </div>

                <div className="product-info">
                  <small>{product.category}</small>
                  <h3>{product.name}</h3>

                  <div className="rating">
                    <Star size={14} fill="currentColor" />
                    <span>BAZAR Collection</span>
                  </div>

                  <div className="price">
                    <b>৳{product.price}</b>
                    {product.old > 0 && <del>৳{product.old}</del>}
                  </div>

                  <div className="product-buttons">

                    <button
                      className="add-btn"
                      onClick={() => addToCart(product)}
                    >
                      কার্টে যোগ করুন
                    </button>

                    <button
                      className="buy-btn"
                      onClick={() => buyNow(product)}
                    >
                      Buy Now
                    </button>

                  </div>
                </div>
              </article>
            ))}

            {!loading && filtered.length === 0 && (
              <p className="empty">কোনো পণ্য পাওয়া যায়নি।</p>
            )}

          </div>
        </section>

        <section className="about-section" id="about">
          <span className="eyebrow">কেন BAZAR?</span>
          <h2>বিশ্বাস ও গুণগত মানই আমাদের অঙ্গীকার</h2>
          <p>
            আমরা চাই বাংলাদেশের প্রতিটি পরিবার তাদের
            প্রতিদিনের খাবারে ফিরে পাক প্রকৃতির আসল স্বাদ।
          </p>
        </section>

      </main>

      <footer id="contact">

        <div className="footer-brand">
          <a className="logo" href="#">
            BAZAR<span className="logo-dot">.</span>
          </a>
          <p>খাঁটি দেশি পণ্যের বিশ্বস্ত ঠিকানা।</p>
        </div>

        <div>
          <h3>যোগাযোগ</h3>
          <p>WhatsApp: 01931070541</p>
          <p>alaminabdullah339@gmail.com</p>
        </div>

        <div>
          <h3>সাহায্য</h3>
          <a href="#products">সকল পণ্য</a>
          <p>অর্ডার ও ডেলিভারি</p>
        </div>

        <div className="copyright">
          © 2026 BAZAR. সর্বস্বত্ব সংরক্ষিত।
        </div>

      </footer>

      {cartOpen && (
        <div
          className="overlay"
          onClick={() => setCartOpen(false)}
        >

          <aside
            className="cart-drawer"
            onClick={e => e.stopPropagation()}
          >

            <div className="cart-title">
              <h2>
                <ShoppingBag /> আপনার কার্ট
              </h2>

              <button
                className="icon-btn"
                onClick={() => setCartOpen(false)}
              >
                <X />
              </button>
            </div>

            {successOrder ? (

              <div className="empty-cart">
                <div style={{ fontSize: 55 }}>🎉</div>
                <h2 style={{ color: '#16a34a' }}>অর্ডার সফল হয়েছে!</h2>
                <p>আপনার অর্ডার গ্রহণ করা হয়েছে।</p>
                <p>Order ID:</p>
                <strong style={{ overflowWrap: 'anywhere' }}>
                  {successOrder}
                </strong>

                <button
                  className="checkout"
                  style={{ marginTop: 20 }}
                  onClick={() => {
                    setSuccessOrder('')
                    setCartOpen(false)
                  }}
                >
                  কেনাকাটা চালিয়ে যান
                </button>
              </div>

            ) : cart.length === 0 ? (

              <div className="empty-cart">
                🛒
                <p>আপনার কার্ট এখন খালি</p>
              </div>

            ) : (

              <>
                <div className="cart-items">

                  {cart.map(item => (
                    <div className="cart-item" key={item.id}>

                      {item.image ? (
                        <img
                          src={item.image}
                          alt={item.name}
                          style={{
                            width: 55,
                            height: 55,
                            objectFit: 'cover',
                            borderRadius: 8
                          }}
                        />
                      ) : (
                        <span className="cart-emoji">
                          {item.emoji || '🛍️'}
                        </span>
                      )}

                      <div className="cart-detail">
                        <b>{item.name}</b>
                        <strong>৳{item.price}</strong>

                        <div className="quantity">

                          <button onClick={() => changeQty(item.id, -1)}>
                            <Minus size={14} />
                          </button>

                          <span>{item.qty}</span>

                          <button onClick={() => changeQty(item.id, 1)}>
                            <Plus size={14} />
                          </button>

                          <button
                            className="remove"
                            onClick={() =>
                              setCart(old =>
                                old.filter(i => i.id !== item.id)
                              )
                            }
                          >
                            <Trash2 size={15} />
                          </button>

                        </div>
                      </div>
                    </div>
                  ))}

                </div>

                <div className="cart-bottom">

                  <div className="total">
                    <span>সর্বমোট</span>
                    <b>৳{total}</b>
                  </div>

                  {!checkoutOpen ? (

                    <button
                      className="checkout"
                      onClick={() => setCheckoutOpen(true)}
                    >
                      <ShoppingBag />
                      অর্ডার সম্পন্ন করুন
                    </button>

                  ) : (

                    <form onSubmit={placeOrder}>

                      <h3>ডেলিভারি তথ্য</h3>

                      <input
                        type="text"
                        placeholder="আপনার সম্পূর্ণ নাম"
                        value={customer.customerName}
                        onChange={e =>
                          setCustomer({
                            ...customer,
                            customerName: e.target.value
                          })
                        }
                        required
                        maxLength={100}
                        style={formInput}
                      />

                      <input
                        type="tel"
                        placeholder="মোবাইল নম্বর"
                        value={customer.phone}
                        onChange={e =>
                          setCustomer({
                            ...customer,
                            phone: e.target.value
                          })
                        }
                        required
                        maxLength={20}
                        style={formInput}
                      />

                      <textarea
                        placeholder="সম্পূর্ণ ডেলিভারি ঠিকানা"
                        value={customer.address}
                        onChange={e =>
                          setCustomer({
                            ...customer,
                            address: e.target.value
                          })
                        }
                        required
                        maxLength={500}
                        rows={3}
                        style={formInput}
                      />

                      <div className="total">
                        <span>অর্ডার মোট</span>
                        <b>৳{total}</b>
                      </div>

                      <button
                        className="checkout"
                        type="submit"
                        disabled={submitting}
                      >
                        {submitting
                          ? 'অর্ডার জমা হচ্ছে...'
                          : 'অর্ডার নিশ্চিত করুন'}
                      </button>

                      <button
                        type="button"
                        className="add-btn"
                        style={{ width: '100%', marginTop: 10 }}
                        onClick={() => setCheckoutOpen(false)}
                      >
                        ফিরে যান
                      </button>

                    </form>
                  )}

                </div>
              </>
            )}

          </aside>
        </div>
      )}

    </div>
  )
}

const formInput = {
  width: '100%',
  boxSizing: 'border-box',
  padding: 12,
  margin: '7px 0',
  border: '1px solid #ddd',
  borderRadius: 7,
  fontSize: 15,
  background: '#fff'
}
