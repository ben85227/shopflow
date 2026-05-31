import { useState, useRef, useEffect } from 'react'
import { Link, useNavigate, useLocation } from 'react-router-dom'
import { useAuthStore } from '../../stores/authStore'
import { useLocalCartStore } from '../../stores/cartStore'
import { useServerCart } from '../../hooks/useCart'
import { useWishlistIds } from '../../hooks/useWishlist'
import { MiniCart } from '../cart/MiniCart'

const NAV_LINKS = [
  { to: '/products', label: '所有商品' },
  { to: '/products?category=tops', label: '上衣' },
  { to: '/products?category=bottoms', label: '下著' },
  { to: '/products?category=outerwear', label: '外套' },
]

export function Navbar() {
  const { isAuthenticated, isAdmin, logout } = useAuthStore()
  const localCart = useLocalCartStore()
  const { data: serverCart } = useServerCart()
  const { data: wishlistIds } = useWishlistIds()
  const navigate = useNavigate()
  const location = useLocation()
  const [isMenuOpen, setIsMenuOpen] = useState(false)
  const [isCartOpen, setIsCartOpen] = useState(false)
  const cartBtnRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    setIsMenuOpen(false)
    setIsCartOpen(false)
  }, [location.pathname])

  const wishlistCount = wishlistIds?.length ?? 0

  const cartCount = isAuthenticated
    ? (serverCart?.reduce((sum, i) => sum + i.quantity, 0) ?? 0)
    : localCart.totalCount()

  const handleLogout = () => {
    logout()
    navigate('/')
  }

  const closeMenu = () => setIsMenuOpen(false)

  return (
    <header className="sticky top-0 z-50 bg-white border-b border-neutral-200">
      <div className="max-w-6xl mx-auto px-4 h-16 flex items-center justify-between">
        <Link to="/" className="text-xl font-bold tracking-tight text-black" onClick={closeMenu}>
          SHOPFLOW
        </Link>

        {/* Desktop nav */}
        <nav className="hidden md:flex items-center gap-8 text-sm font-medium text-neutral-600">
          {NAV_LINKS.map((link) => (
            <Link key={link.to} to={link.to} className="hover:text-black transition-colors">
              {link.label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          {isAuthenticated ? (
            <>
              {isAdmin && (
                <Link to="/admin" className="text-sm text-neutral-600 hover:text-black transition-colors hidden md:block px-2">
                  後台
                </Link>
              )}
              <Link to="/orders" className="text-sm text-neutral-600 hover:text-black transition-colors hidden md:block px-2">
                訂單
              </Link>
              <Link to="/wishlist" className="relative hidden md:flex items-center p-2 hover:bg-neutral-100 rounded-full transition-colors">
                <span className="text-base leading-none">♡</span>
                {wishlistCount > 0 && (
                  <span className="absolute -top-1 -right-1 w-4 h-4 bg-black text-white text-[10px] font-bold rounded-full flex items-center justify-center">
                    {wishlistCount > 9 ? '9+' : wishlistCount}
                  </span>
                )}
              </Link>
              <button
                onClick={handleLogout}
                className="text-sm text-neutral-600 hover:text-black transition-colors hidden md:block px-2"
              >
                登出
              </button>
            </>
          ) : (
            <Link to="/login" className="text-sm text-neutral-600 hover:text-black transition-colors hidden md:block px-2">
              登入
            </Link>
          )}

          <div ref={cartBtnRef} className="relative">
            <button
              onClick={() => setIsCartOpen((v) => !v)}
              className="relative p-2 hover:bg-neutral-100 rounded-full transition-colors"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5}
                  d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" />
              </svg>
              {cartCount > 0 && (
                <span className="absolute -top-1 -right-1 w-4 h-4 bg-black text-white text-[10px] font-bold rounded-full flex items-center justify-center">
                  {cartCount > 9 ? '9+' : cartCount}
                </span>
              )}
            </button>
            {isCartOpen && <MiniCart onClose={() => setIsCartOpen(false)} toggleRef={cartBtnRef} />}
          </div>

          {/* Hamburger button */}
          <button
            onClick={() => setIsMenuOpen((v) => !v)}
            className="md:hidden p-2 hover:bg-neutral-100 rounded-full transition-colors"
            aria-label="選單"
          >
            {isMenuOpen ? (
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M6 18L18 6M6 6l12 12" />
              </svg>
            ) : (
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 6h16M4 12h16M4 18h16" />
              </svg>
            )}
          </button>
        </div>
      </div>

      {/* Mobile menu */}
      {isMenuOpen && (
        <div className="md:hidden border-t border-neutral-100 bg-white">
          <nav className="max-w-6xl mx-auto px-4 py-3 flex flex-col">
            {NAV_LINKS.map((link) => (
              <Link
                key={link.to}
                to={link.to}
                onClick={closeMenu}
                className="py-3 text-sm font-medium text-neutral-700 hover:text-black border-b border-neutral-100 last:border-0 transition-colors"
              >
                {link.label}
              </Link>
            ))}
            {isAuthenticated ? (
              <>
                {isAdmin && (
                  <Link to="/admin" onClick={closeMenu}
                    className="py-3 text-sm font-medium text-neutral-700 hover:text-black border-b border-neutral-100 transition-colors">
                    後台管理
                  </Link>
                )}
                <Link to="/orders" onClick={closeMenu}
                  className="py-3 text-sm font-medium text-neutral-700 hover:text-black border-b border-neutral-100 transition-colors">
                  我的訂單
                </Link>
                <Link to="/wishlist" onClick={closeMenu}
                  className="py-3 text-sm font-medium text-neutral-700 hover:text-black border-b border-neutral-100 transition-colors">
                  收藏清單
                </Link>
                <button onClick={() => { handleLogout(); closeMenu() }}
                  className="py-3 text-sm font-medium text-neutral-700 hover:text-black text-left transition-colors">
                  登出
                </button>
              </>
            ) : (
              <Link
                to="/login"
                onClick={closeMenu}
                className="py-3 text-sm font-medium text-neutral-700 hover:text-black transition-colors"
              >
                登入
              </Link>
            )}
          </nav>
        </div>
      )}
    </header>
  )
}
