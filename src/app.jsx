
import { useState, useEffect } from 'react'
import Admin from './admin.jsx'
import { getProducts } from './data'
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
  if (window.location.pathname === '/admin') {
    return <Admin />
  }

  const [products, setProducts] = useState(demoProducts)
  const [category, setCategory] = useState('সব পণ্য')
  const [search, setSearch] = useState('')
  const [cart, setCart] = useState([])
  const [cartOpen, setCartOpen] = useState(false)
  const [menuOpen, setMenuOpen] = useState(false)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function loadProducts() {
      try {
        const firebaseProducts = await getProducts()

        if (firebaseProducts.length > 0) {
          setProducts(firebaseProducts)
        }
      } catch (error) {
        console.error('Product loading error:', error)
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

  const addToCart = (product) => {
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

  const checkout = () => {
    if (!cart.length) return

    const orderMessage = cart.map(item =>
      `${item.name} x ${item.qty} = ৳${item.price * item.qty}`
    ).join('\n')

    const message =
      `আসসালামু আলাইকুম, BAZAR থেকে অর্ডার করতে চাই:\n\n` +
      `${orderMessage}\n\nমোট: ৳${total}\n\nআমার ঠিকানা:`

    window.open(
      `https://wa.me/8801931070541?text=${encodeURIComponent(message)}`,
      '_blank'
    )
  }

  const buyNow = (product) => {
    addToCart(product)
    setCartOpen(true)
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
            onClick={() => setCartOpen(true)}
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

            {loading && (
              <p className="empty">পণ্য লোড হচ্ছে...</p>
            )}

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
                    {product.old && <del>৳{product.old}</del>}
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
              <p className="empty">
                কোনো পণ্য পাওয়া যায়নি।
              </p>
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

            {cart.length === 0 ? (

              <div className="empty-cart">
                🛒
                <p>আপনার কার্ট এখন খালি</p>
              </div>

            ) : (

              <>
                <div className="cart-items">

                  {cart.map(item => (

                    <div className="cart-item" key={item.id}>

                      <span className="cart-emoji">
                        {item.emoji || '🛍️'}
                      </span>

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
                              setCart(old => old.filter(i => i.id !== item.id))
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

                  <button className="checkout" onClick={checkout}>
                    <MessageCircle />
                    WhatsApp-এ অর্ডার করুন
                  </button>

                </div>

              </>

            )}

          </aside>

        </div>

      )}

    </div>
  )
}
