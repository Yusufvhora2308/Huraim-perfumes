
import React, { useMemo, useState, useEffect } from 'react'
import {
  Search, ShoppingBag, Heart, Menu, X, ArrowRight, SlidersHorizontal,
  MessageCircle, Phone, Mail, MapPin, Sparkles, Plus, Minus, Trash2,
  Check, ShieldCheck, Truck, Gift
} from 'lucide-react'

import html2canvas from 'html2canvas'
import { products, categories } from './data/products'
import storyImage from './assets/huraim-story.png'

const PHONE = '916353711807'
const EMAIL = 'huraimperfumebarodawala@gmail.com'
const MAP = 'https://www.google.com/maps/search/?api=1&query=Gulzar+Park'
 

const money = value =>
  value == null
    ? 'Price on enquiry'
    : `₹${Number(value).toLocaleString('en-IN', {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2
      })}`

const waLink = message =>
  `https://wa.me/${PHONE}?text=${encodeURIComponent(message)}`

const getVariants = product =>
  product.variants?.length
    ? product.variants
    : [{
        size: product.size || 'Standard',
        price: product.price ?? null,
        oldPrice: product.oldPrice ?? null
      }]

const firstPricedVariant = product =>
  getVariants(product).find(v => v.price != null) || getVariants(product)[0]

const cartKey = (id, size) => `${id}-${size}`

const readStorage = (key, fallback = []) => {
  try {
    const value = JSON.parse(localStorage.getItem(key) || 'null')
    return value ?? fallback
  } catch {
    return fallback
  }
}

const saveStorage = (key, value) => {
  try {
    localStorage.setItem(key, JSON.stringify(value))
  } catch (error) {
    console.error('Storage error:', error)
  }
}

function App() {
  const [category, setCategory] = useState('All')
  const [search, setSearch] = useState('')
  const [sort, setSort] = useState('featured')
  const [maxPrice, setMaxPrice] = useState(2000)

  const [wishlist, setWishlist] = useState(() => {
    const saved = readStorage('huraim-wishlist')
    return Array.isArray(saved) ? saved : []
  })

  const [cart, setCart] = useState(() => {
    const saved = readStorage('huraim-cart')

    return Array.isArray(saved)
      ? saved.map(item => {
          const size = item.size || 'Standard'

          return {
            ...item,
            size,
            cartKey: item.cartKey || cartKey(item.id, size),
            qty: Math.max(1, Number(item.qty) || 1)
          }
        })
      : []
  })

  const [drawer, setDrawer] = useState('')
  const [selected, setSelected] = useState(null)
  const [selectedSize, setSelectedSize] = useState('')
  const [mobileMenu, setMobileMenu] = useState(false)
  const [finder, setFinder] = useState('')
  const [showFinder, setShowFinder] = useState(false)
  const [toast, setToast] = useState('')

  useEffect(() => {
    saveStorage('huraim-wishlist', wishlist)
  }, [wishlist])

  useEffect(() => {
    saveStorage('huraim-cart', cart)
  }, [cart])

  useEffect(() => {
    if (!toast) return

    const timer = window.setTimeout(() => setToast(''), 2500)
    return () => window.clearTimeout(timer)
  }, [toast])

  const notify = message => setToast(message)

  const saveWishlist = next => setWishlist(next)
  const saveCart = next => setCart(next)

  const openProduct = product => {
    setSelected(product)

    const variant = firstPricedVariant(product)
    setSelectedSize(variant?.size || getVariants(product)[0]?.size || '')
  }

  const visible = useMemo(() => {
    let list = products.filter(product => {
      const categoryMatch =
        category === 'All' || product.category === category

      const searchMatch =
        `${product.name} ${product.category} ${product.type || ''}`
          .toLowerCase()
          .includes(search.toLowerCase().trim())

      const prices = getVariants(product)
        .map(v => v.price)
        .filter(price => price != null)

      const priceMatch =
        maxPrice === 2000 || prices.some(price => price <= maxPrice)

      return categoryMatch && searchMatch && priceMatch
    })

    if (sort === 'low') {
      list.sort(
        (a, b) =>
          (firstPricedVariant(a)?.price ?? Infinity) -
          (firstPricedVariant(b)?.price ?? Infinity)
      )
    }

    if (sort === 'high') {
      list.sort(
        (a, b) =>
          (firstPricedVariant(b)?.price ?? -Infinity) -
          (firstPricedVariant(a)?.price ?? -Infinity)
      )
    }

    if (sort === 'name') {
      list.sort((a, b) => a.name.localeCompare(b.name))
    }

    return list
  }, [category, search, sort, maxPrice])

  const addCart = (product, size = null, qty = 1) => {
    const variants = getVariants(product)

    const variant = size
      ? variants.find(item => item.size === size)
      : firstPricedVariant(product)

    if (!variant || variant.price == null) {
      notify('Please contact us to confirm this size price')
      return false
    }

    const key = cartKey(product.id, variant.size)
    const existing = cart.find(item => item.cartKey === key)

    const item = {
      ...product,
      size: variant.size,
      price: variant.price,
      oldPrice: variant.oldPrice ?? null,
      cartKey: key
    }

    saveCart(
      existing
        ? cart.map(current =>
            current.cartKey === key
              ? { ...current, qty: current.qty + qty }
              : current
          )
        : [...cart, { ...item, qty }]
    )

    notify('Added to your enquiry cart')
    return true
  }

  const changeQty = (key, delta) => {
    saveCart(
      cart.map(item =>
        item.cartKey === key
          ? { ...item, qty: Math.max(1, item.qty + delta) }
          : item
      )
    )
  }

  const removeCartItem = key => {
    saveCart(cart.filter(item => item.cartKey !== key))
    notify('Product removed from cart')
  }

  const total = cart.reduce(
    (sum, item) => sum + (Number(item.price) || 0) * item.qty,
    0
  )

  const toggleWish = product => {
    const next = wishlist.includes(product.id)
      ? wishlist.filter(id => id !== product.id)
      : [...wishlist, product.id]

    saveWishlist(next)

    notify(
      next.includes(product.id)
        ? 'Saved to wishlist'
        : 'Removed from wishlist'
    )
  }

  const orderMessage = cart.length
    ? `Hello Huraim Perfumes! I would like to enquire about these products:\n\n${cart
        .map(
          item =>
            `• ${item.name} (${item.size}) x ${item.qty} — ${money(
              item.price * item.qty
            )}`
        )
        .join('\n')}\n\nEstimated catalogue total: ${money(total)}\nPlease confirm current availability, final price and delivery details.`
    : 'Hello Huraim Perfumes! I would like to know more about your products.'

  const goProducts = () => {
    document.getElementById('collections')?.scrollIntoView({
      behavior: 'smooth'
    })
    setMobileMenu(false)
  }

  const ProductCard = ({ p }) => {
    const variant = firstPricedVariant(p)
    const isWishlisted = wishlist.includes(p.id)

    return (
      <article className="product-card">
        <div
          className="product-image"
          onClick={() => openProduct(p)}
          role="button"
          tabIndex="0"
          onKeyDown={event =>
            event.key === 'Enter' && openProduct(p)
          }
        >
          {p.image ? (
            <img src={p.image} alt={p.name} loading="lazy" />
          ) : (
            <div className="product-image-placeholder">
              <span>HURAIM</span>
              <small>{p.category}</small>
            </div>
          )}

          {p.tag && <span className="tag">{p.tag}</span>}

          <button
            className={`wish ${isWishlisted ? 'active' : ''}`}
            aria-label="Toggle wishlist"
            onClick={event => {
              event.stopPropagation()
              toggleWish(p)
            }}
          >
            <Heart
              size={18}
              fill={isWishlisted ? 'currentColor' : 'none'}
            />
          </button>

          <button
            className="quick-add"
            onClick={event => {
              event.stopPropagation()
              addCart(p, variant?.size)
            }}
          >
            <Plus size={15} /> Add to enquiry
          </button>
        </div>

        <div className="product-info">
          <div className="product-meta">
            <span>{p.category}</span>
          </div>

          <h3 onClick={() => openProduct(p)}>{p.name}</h3>

          <div className="price-line">
            <strong>{money(variant?.price)}</strong>
            {variant?.oldPrice != null && (
              <del>{money(variant.oldPrice)}</del>
            )}
            <small>{variant?.size || p.size}</small>
          </div>

          {getVariants(p).length > 1 && (
            <small className="variant-hint">
              Multiple sizes — select on product
            </small>
          )}
        </div>
      </article>
    )
  }

  const downloadOrderImage = async () => {
  const element = document.getElementById('whatsapp-order-summary')

  if (!element) return

  try {
    const canvas = await html2canvas(element, {
      backgroundColor: '#ffffff',
      scale: 2,
      useCORS: true
    })

    const link = document.createElement('a')
    link.download = 'huraim-order-summary.png'
    link.href = canvas.toDataURL('image/png')
    link.click()

    notify('Order summary image downloaded')
  } catch (error) {
    console.error(error)
    notify('Image download failed. Please try again.')
  }
}

  const activeVariant = selected
    ? getVariants(selected).find(
        variant => variant.size === selectedSize
      )
    : null

  return (
    <div className="app">
      <div className="announcement">
        A fragrance for every moment <span>✦</span> Discover your signature scent
      </div>

      <header className="header">
        <button
          className="icon-btn mobile-only"
          onClick={() => setMobileMenu(!mobileMenu)}
          aria-label="Menu"
        >
          {mobileMenu ? <X /> : <Menu />}
        </button>

     <a className="brand" href="#home">
  <span className="brand-mark">BP</span>
  <span>
    BARODAWALA
    <small>PERFUMES</small>
  </span>
</a>

        <nav className={mobileMenu ? 'nav open' : 'nav'}>
          <a href="#home" onClick={() => setMobileMenu(false)}>Home</a>
          <a href="#collections" onClick={() => setMobileMenu(false)}>Shop</a>
          <a href="#story" onClick={() => setMobileMenu(false)}>Our Story</a>
          <a href="#contact" onClick={() => setMobileMenu(false)}>Contact</a>
        </nav>

        <div className="header-actions">
          <label className="search-box">
            <Search size={17} />
            <input
              value={search}
              onChange={event => {
                setSearch(event.target.value)
                goProducts()
              }}
              placeholder="Search fragrances"
            />
          </label>

          <button
            className="icon-btn"
            onClick={() => setDrawer('wishlist')}
            aria-label="Wishlist"
          >
            <Heart />
            <i>{wishlist.length}</i>
          </button>

          <button
            className="icon-btn"
            onClick={() => setDrawer('cart')}
            aria-label="Enquiry cart"
          >
            <ShoppingBag />
            <i>{cart.reduce((sum, item) => sum + item.qty, 0)}</i>
          </button>
        </div>
      </header>

      <main>
        <section className="hero" id="home">
          <div className="hero-copy">
            <p className="eyebrow">
              <span /> THE ART OF FRAGRANCE
            </p>

            <h1>
              Leave a little
              <br />
              <em>fragrance</em>
              <br />
              wherever you go.
            </h1>

            <p className="hero-text">
              Discover scents that speak before you do. Explore Huraim
              perfumes, attars and fresheners for every moment.
            </p>

            <div className="hero-buttons">
              <button className="btn gold" onClick={goProducts}>
                Explore collection <ArrowRight size={17} />
              </button>

              <button
                className="text-btn"
                onClick={() => setShowFinder(true)}
              >
                Find your fragrance <Sparkles size={16} />
              </button>
            </div>

            <div className="hero-proof">
              <span><ShieldCheck /> Product details from catalogue</span>
              <span><MessageCircle /> Personal assistance</span>
            </div>
          </div>

          
<div className="hero-visual">

  <div className="hero-glow" />

  {/* Decorative circular rings */}
  <div className="hero-orbit hero-orbit-one" />
  <div className="hero-orbit hero-orbit-two" />

  {/* Main luxury circle */}
  <div className="hero-luxury-circle">
    <div className="hero-circle-inner">

      <span className="circle-top-text">
        THE ART OF FRAGRANCE
      </span>

      <div className="circle-monogram">
        H
      </div>

      <span className="circle-brand-name">
        HURAIM
      </span>

      <span className="circle-divider">
        <i /> ✦ <i />
      </span>

      <span className="circle-bottom-text">
        PERFUMES · ATTARS · FRESHENERS
      </span>

    </div>
  </div>

  {/* Floating gold badge */}
  <div className="hero-stamp">
    <span>✦</span>
    <b>H</b>
    <small>EST. WITH ELEGANCE</small>
  </div>

  {/* Floating information */}
  <div className="hero-floating-label">
    <Sparkles size={15} />
    <span>
      <b>YOUR SIGNATURE</b>
      <small>YOUR FRAGRANCE</small>
    </span>
  </div>

  <div className="hero-caption">
    THE HURAIM COLLECTION
    <b>01 / {products.length}</b>
  </div>

</div>

        </section>

        <section className="benefits">
          <div>
            <Truck />
            <span>
              <b>Delivery assistance</b>
              <small>Details confirmed on WhatsApp</small>
            </span>
          </div>
          <div>
            <Gift />
            <span>
              <b>Gift-worthy fragrances</b>
              <small>Find a scent for every occasion</small>
            </span>
          </div>
          <div>
            <MessageCircle />
            <span>
              <b>Personal support</b>
              <small>Talk directly with our team</small>
            </span>
          </div>
        </section>

        <section className="section collection" id="collections">
          <div className="section-heading">
            <div>
              <p className="eyebrow">HURAIM CATALOGUE</p>
              <h2>Explore the <em>collection</em></h2>
              <p className="muted">
                Official product names and listed catalogue prices.
                Confirm availability before ordering.
              </p>
            </div>

            <button
              className="text-btn desktop-only"
              onClick={() => {
                setCategory('All')
                setSearch('')
                setMaxPrice(2000)
              }}
            >
              View all products <ArrowRight size={16} />
            </button>
          </div>

          <div className="category-pills">
            {categories.map(item => (
              <button
                key={item}
                className={category === item ? 'selected' : ''}
                onClick={() => setCategory(item)}
              >
                {item}
              </button>
            ))}
          </div>

          <div className="filter-row">
            <span>{visible.length} products</span>

            <div>
              <SlidersHorizontal size={15} />

              <select
                value={sort}
                onChange={event => setSort(event.target.value)}
              >
                <option value="featured">Featured</option>
                <option value="low">Price: low to high</option>
                <option value="high">Price: high to low</option>
                <option value="name">Name: A to Z</option>
              </select>

              <select
                value={maxPrice}
                onChange={event => setMaxPrice(Number(event.target.value))}
              >
                <option value="2000">All prices</option>
                <option value="500">Under ₹500</option>
                <option value="800">Under ₹800</option>
                <option value="1200">Under ₹1,200</option>
              </select>
            </div>
          </div>

          <div className="product-grid">
            {visible.map(product => (
              <ProductCard key={product.id} p={product} />
            ))}
          </div>

          {!visible.length && (
            <div className="empty">
              <Search size={30} />
              <h3>No products found</h3>
              <p>Try another search or category.</p>
              <button
                className="btn dark"
                onClick={() => {
                  setSearch('')
                  setCategory('All')
                  setMaxPrice(2000)
                }}
              >
                Clear filters
              </button>
            </div>
          )}
        </section>

        <section className="finder-band">
          <div className="finder-icon"><Sparkles /></div>
          <div>
            <p className="eyebrow">YOUR SCENT, YOUR STORY</p>
            <h2>Not sure where to start?</h2>
            <p>Choose a collection and explore matching products.</p>
          </div>
          <button
            className="btn outline-light"
            onClick={() => setShowFinder(true)}
          >
            Discover your scent <ArrowRight size={17} />
          </button>
        </section>

        <section className="story section" id="story">
          <div className="story-image">
  <img
    src={storyImage}
    alt="Huraim Perfumes luxury fragrance collection"
    className="story-main-image"
  />


</div>

          <div className="story-copy">
            <p className="eyebrow">THE HURAIM EXPERIENCE</p>
            <h2>
              More than a scent.
              <br />
              <em>A signature.</em>
            </h2>

            <p>
              Explore Huraim perfumes, attars and car & room fresheners.
              Product sizes and listed prices are shown where verified.
            </p>

            <p>
              Need a recommendation, product details or delivery
              information? We’re just a WhatsApp message away.
            </p>

            <button
              className="btn dark"
              onClick={() =>
                window.open(
                  waLink('Hello Huraim Perfumes! Please help me choose a fragrance.'),
                  '_blank',
                  'noopener,noreferrer'
                )
              }
            >
              Talk to our team <MessageCircle size={17} />
            </button>
          </div>
        </section>

        <section className="contact section" id="contact">
          <div className="contact-heading">
            <p className="eyebrow">WE’RE HERE TO HELP</p>
            <h2>Let’s find your <em>fragrance.</em></h2>
            <p>
              For product availability, orders and delivery details,
              connect with us directly.
            </p>
          </div>

          <div className="contact-grid">
            <a
              href={waLink('Hello Huraim Perfumes! I would like to enquire about your products.')}
              target="_blank"
              rel="noreferrer"
            >
              <MessageCircle />
              <span>
                <small>WHATSAPP</small>
                <b>+91 6353711807</b>
                <em>Chat with us <ArrowRight size={14} /></em>
              </span>
            </a>

            <a
  href={waLink('Hello Huraim Perfumes! I would like to enquire about your products.')}
  target="_blank"
  rel="noreferrer"
>
  <Phone />
  <span>
    <small>WHATSAPP</small>
    <b>+91 6353711807</b>
    <em>Chat with us <ArrowRight size={14} /></em>
  </span>
</a>

           <a
  href={`https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(EMAIL)}`}
  target="_blank"
  rel="noreferrer"
>
  <Mail />
  <span>
    <small>EMAIL</small>
    <b className="email-text">{EMAIL}</b>
    <em>Send an email <ArrowRight size={14} /></em>
  </span>
</a>

            <a href={MAP} target="_blank" rel="noreferrer">
              <MapPin />
              <span>
                <small>FIND US</small>
                <b>View store location</b>
                <em>Open Google Maps <ArrowRight size={14} /></em>
              </span>
            </a>
          </div>
        </section>
      </main>

      <footer>
        <div className="footer-top">
          <a className="brand footer-brand" href="#home">
            <span className="brand-mark">H</span>
            <span>
              BARODAWALA
              <small>PERFUMES</small>
            </span>
          </a>

          <p>
            Discover your signature scent.
            <br />
            A fragrance for every moment.
          </p>

          <a
            className="footer-wa"
            href={waLink('Hello Huraim Perfumes!')}
            target="_blank"
            rel="noreferrer"
          >
            <MessageCircle /> WhatsApp us
          </a>
        </div>

        <div className="footer-bottom">
          <span>
            © {new Date().getFullYear()} Huraim Perfumes. All rights reserved.
          </span>
          <span>
            Orders and availability are confirmed personally via WhatsApp.
          </span>
        </div>
      </footer>

      <a
        className="floating-wa"
        href={waLink('Hello Huraim Perfumes! I would like to enquire about your products.')}
        target="_blank"
        rel="noreferrer"
        aria-label="WhatsApp"
      >
        <MessageCircle />
        <span>Chat with us</span>
      </a>

      {drawer && (
        <div
          className="overlay"
          onMouseDown={event =>
            event.target === event.currentTarget && setDrawer('')
          }
        >
          <aside className="drawer">
            <div className="drawer-head">
              <h2>
                {drawer === 'cart' ? 'Your enquiry cart' : 'Your wishlist'}
              </h2>
              <button
                className="icon-btn"
                onClick={() => setDrawer('')}
              >
                <X />
              </button>
            </div>

            {drawer === 'cart' ? (
              cart.length ? (
                <>
                  <div className="drawer-items">
                    {cart.map(item => (
                      <div className="drawer-item" key={item.cartKey}>
                        {item.image ? (
                          <img src={item.image} alt={item.name} />
                        ) : (
                          <div className="drawer-image-placeholder">H</div>
                        )}

                        <div className="drawer-item-info">
                          <b>{item.name}</b>
                          <small>{item.size} · {money(item.price)}</small>

                          <div className="qty">
                            <button onClick={() => changeQty(item.cartKey, -1)}>
                              <Minus size={13} />
                            </button>
                            <span>{item.qty}</span>
                            <button onClick={() => changeQty(item.cartKey, 1)}>
                              <Plus size={13} />
                            </button>
                          </div>
                        </div>

                        <button
                          className="remove"
                          onClick={() => removeCartItem(item.cartKey)}
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    ))}
                  </div>

                  <div id="whatsapp-order-summary" className="order-summary-image">
  <h2>HURAIM PERFUMES</h2>
  <p>Customer Product Enquiry</p>

  {cart.map(item => (
    <div key={item.cartKey} className="summary-product">
      {item.image && (
        <img
          src={item.image}
          alt={item.name}
          crossOrigin="anonymous"
        />
      )}

      <div>
        <b>{item.name}</b>
        <p>Size: {item.size}</p>
        <p>Quantity: {item.qty}</p>
        <p>Price: {money(item.price * item.qty)}</p>
      </div>
    </div>
  ))}

  <h3>Estimated Total: {money(total)}</h3>
  <p>Please confirm final price and availability.</p>
</div>

                  <div className="drawer-total">
                    <span>Estimated catalogue total</span>
                    <b>{money(total)}</b>
                    <small>
                      Final price, stock and delivery will be confirmed by our team.
                    </small>
            <button
  className="btn dark full"
  onClick={downloadOrderImage}
>
  <ShoppingBag size={16} />
  Download Product Images
</button>
                    <a
                      className="btn gold full"
                      href={waLink(orderMessage)}
                      target="_blank"
                      rel="noreferrer"
                      onClick={() => setDrawer('')}
                    >
                      Send enquiry on WhatsApp <ArrowRight size={16} />
                    </a>
                  </div>
                </>
              ) : (
                <div className="empty">
                  <ShoppingBag />
                  <h3>Your cart is waiting</h3>
                  <p>Add products to create an enquiry.</p>
                  <button
                    className="btn dark"
                    onClick={() => {
                      setDrawer('')
                      goProducts()
                    }}
                  >
                    Explore products
                  </button>
                </div>
              )
            ) : wishlist.length ? (
              <div className="drawer-items">
                {products
                  .filter(product => wishlist.includes(product.id))
                  .map(product => {
                    const variant = firstPricedVariant(product)

                    return (
                      <div className="drawer-item" key={product.id}>
                        {product.image ? (
                          <img src={product.image} alt={product.name} />
                        ) : (
                          <div className="drawer-image-placeholder">H</div>
                        )}

                        <div className="drawer-item-info">
                          <b>{product.name}</b>
                          <small>
                            {variant?.size} · {money(variant?.price)}
                          </small>
                          <button
                            className="mini-link"
                            onClick={() => addCart(product, variant?.size)}
                          >
                            Add to enquiry
                          </button>
                        </div>

                        <button
                          className="remove"
                          onClick={() => toggleWish(product)}
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    )
                  })}
              </div>
            ) : (
              <div className="empty">
                <Heart />
                <h3>No saved products yet</h3>
                <p>Tap the heart on a product to save it here.</p>
                <button
                  className="btn dark"
                  onClick={() => {
                    setDrawer('')
                    goProducts()
                  }}
                >
                  Explore products
                </button>
              </div>
            )}
          </aside>
        </div>
      )}

      {selected && (
        <div
          className="overlay modal-overlay"
          onMouseDown={event =>
            event.target === event.currentTarget && setSelected(null)
          }
        >
          <div className="product-modal">
            <button
              className="modal-close icon-btn"
              onClick={() => setSelected(null)}
            >
              <X />
            </button>

            {selected.image ? (
              <img src={selected.image} alt={selected.name} />
            ) : (
              <div className="modal-image-placeholder">HURAIM</div>
            )}

            <div className="modal-copy">
              <p className="eyebrow">{selected.category}</p>
              <h2>{selected.name}</h2>

              <div className="modal-price">
                {money(activeVariant?.price)}
                {activeVariant?.oldPrice != null && (
                  <del>{money(activeVariant.oldPrice)}</del>
                )}
              </div>

              {selected.description && <p>{selected.description}</p>}

              {selected.notes?.length > 0 && (
                <div className="notes">
                  <b>Fragrance notes</b>
                  <div>
                    {selected.notes.map(note => (
                      <span key={note}>{note}</span>
                    ))}
                  </div>
                </div>
              )}

              <label className="size-label">
                Select size:
                <select
                  value={selectedSize}
                  onChange={event => setSelectedSize(event.target.value)}
                >
                  {getVariants(selected).map(variant => (
                    <option key={variant.size} value={variant.size}>
                      {variant.size}
                      {variant.price == null
                        ? ' — price on enquiry'
                        : ` — ${money(variant.price)}`}
                    </option>
                  ))}
                </select>
              </label>

              <button
                className="btn dark full"
                disabled={!activeVariant || activeVariant.price == null}
                onClick={() => {
                  const added = addCart(selected, selectedSize)
                  if (added) {
                    setSelected(null)
                    setDrawer('cart')
                  }
                }}
              >
                <ShoppingBag size={17} /> Add to enquiry cart
              </button>

              <a
                className="direct-wa"
                href={waLink(
                  `Hello Huraim Perfumes! I am interested in ${selected.name} (${selectedSize}). Please confirm current price and availability.`
                )}
                target="_blank"
                rel="noreferrer"
              >
                Enquire directly on WhatsApp <ArrowRight size={15} />
              </a>
            </div>
          </div>
        </div>
      )}

      {showFinder && (
        <div
          className="overlay modal-overlay"
          onMouseDown={event =>
            event.target === event.currentTarget && setShowFinder(false)
          }
        >
          <div className="finder-modal">
            <button
              className="modal-close icon-btn"
              onClick={() => setShowFinder(false)}
            >
              <X />
            </button>

            <div className="finder-icon"><Sparkles /></div>
            <p className="eyebrow">HURAIM COLLECTION FINDER</p>
            <h2>What would you like to explore?</h2>
            <p>Select a collection to browse its products.</p>

            <div className="finder-options">
              {categories
                .filter(type => type !== 'All')
                .map(type => (
                  <button
                    className={finder === type ? 'chosen' : ''}
                    key={type}
                    onClick={() => setFinder(type)}
                  >
                    {type}
                    {finder === type && <Check size={16} />}
                  </button>
                ))}
            </div>

            <button
              className="btn gold full"
              disabled={!finder}
              onClick={() => {
                setCategory(finder)
                setSearch('')
                setMaxPrice(2000)
                setShowFinder(false)
                setFinder('')
                goProducts()
              }}
            >
              Explore collection <ArrowRight size={16} />
            </button>
          </div>
        </div>
      )}

      {toast && (
        <div className="toast">
          <Check size={16} />
          {toast}
        </div>
      )}
    </div>
  )
}

export default App
