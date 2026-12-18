import { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { BookOpen, LayoutDashboard, LogOut, Menu, ShoppingBag, User, X } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';

export default function Navbar() {
  const { user, isAuthenticated, isAdmin, logout } = useAuth();
  const { totalCount } = useCart();
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);

  const handleLogout = () => {
    logout();
    setMenuOpen(false);
    navigate('/');
  };

  const navLinkClass = ({ isActive }) =>
    `text-sm font-medium transition-colors ${
      isActive ? 'text-forest font-semibold' : 'text-muted hover:text-ink'
    }`;

  return (
    <header className="sticky top-0 z-40 bg-cream/90 backdrop-blur-md border-b border-borderwarm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
        {/* Loqo */}
        <Link to="/" className="flex items-center gap-2.5 text-forest">
          <div className="w-9 h-9 rounded-xl bg-forest text-cream flex items-center justify-center shadow-sm">
            <BookOpen size={20} />
          </div>
          <div className="leading-tight">
            <span className="font-serif text-xl font-bold tracking-tight block">KitabEvi</span>
            <span className="text-[10px] uppercase tracking-[0.18em] text-muted hidden sm:block">
              Onlayn Mağaza
            </span>
          </div>
        </Link>

        {/* Masaüstü menyu */}
        <nav className="hidden md:flex items-center gap-7">
          <NavLink to="/" className={navLinkClass}>
            Ana Səhifə
          </NavLink>
          <NavLink to="/catalog" className={navLinkClass}>
            Kataloq
          </NavLink>
          {isAdmin && (
            <NavLink
              to="/admin"
              className={({ isActive }) =>
                `inline-flex items-center gap-1.5 text-sm font-medium transition-colors ${
                  isActive ? 'text-terracotta font-semibold' : 'text-terracotta/85 hover:text-terracotta'
                }`
              }
            >
              <LayoutDashboard size={16} />
              Admin Panel
            </NavLink>
          )}
        </nav>

        {/* Sağ əməliyyatlar */}
        <div className="hidden md:flex items-center gap-3">
          <Link
            to="/cart"
            className="relative inline-flex items-center gap-2 px-3.5 py-2 rounded-xl border border-borderwarm bg-white text-sm font-medium text-ink hover:border-forest transition-colors"
          >
            <ShoppingBag size={17} />
            <span>Səbət</span>
            {totalCount > 0 && (
              <span className="bg-terracotta text-white text-xs font-bold min-w-[20px] h-5 px-1.5 rounded-full flex items-center justify-center">
                {totalCount}
              </span>
            )}
          </Link>

          {isAuthenticated ? (
            <div className="flex items-center gap-2">
              <Link
                to="/profile"
                className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-sand text-sm font-medium text-ink hover:bg-borderwarm/70 transition-colors"
              >
                <User size={16} />
                <span className="max-w-[130px] truncate">{user.ad_soyad}</span>
              </Link>
              <button
                type="button"
                onClick={handleLogout}
                title="Çıxış"
                className="p-2 rounded-xl border border-borderwarm bg-white text-muted hover:text-red-600 hover:border-red-200 transition-colors"
              >
                <LogOut size={17} />
              </button>
            </div>
          ) : (
            <div className="flex items-center gap-2">
              <Link
                to="/login"
                className="text-sm font-medium text-ink px-3.5 py-2 rounded-xl hover:bg-sand transition-colors"
              >
                Daxil ol
              </Link>
              <Link
                to="/register"
                className="text-sm font-medium bg-forest text-white px-4 py-2 rounded-xl hover:bg-forest-light transition-colors"
              >
                Qeydiyyat
              </Link>
            </div>
          )}
        </div>

        {/* Mobil düymələr */}
        <div className="flex md:hidden items-center gap-2">
          <Link to="/cart" className="relative p-2 rounded-xl bg-white border border-borderwarm">
            <ShoppingBag size={19} />
            {totalCount > 0 && (
              <span className="absolute -top-1.5 -right-1.5 bg-terracotta text-white text-[10px] font-bold w-5 h-5 rounded-full flex items-center justify-center">
                {totalCount}
              </span>
            )}
          </Link>
          <button
            type="button"
            onClick={() => setMenuOpen((o) => !o)}
            className="p-2 rounded-xl bg-white border border-borderwarm"
            aria-label="Menyu"
          >
            {menuOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </div>

      {/* Mobil açılan menyu */}
      {menuOpen && (
        <div className="md:hidden border-t border-borderwarm bg-white px-4 py-4 space-y-3 shadow-lg">
          <Link to="/" onClick={() => setMenuOpen(false)} className="block py-1.5 font-medium">
            Ana Səhifə
          </Link>
          <Link to="/catalog" onClick={() => setMenuOpen(false)} className="block py-1.5 font-medium">
            Kataloq
          </Link>
          {isAdmin && (
            <Link
              to="/admin"
              onClick={() => setMenuOpen(false)}
              className="block py-1.5 font-medium text-terracotta"
            >
              Admin Panel
            </Link>
          )}
          <div className="pt-3 border-t border-sand flex flex-col gap-2">
            {isAuthenticated ? (
              <>
                <Link
                  to="/profile"
                  onClick={() => setMenuOpen(false)}
                  className="py-2 px-3 rounded-xl bg-sand font-medium text-center"
                >
                  Kabinet ({user.ad_soyad})
                </Link>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="py-2 px-3 rounded-xl border border-red-200 text-red-600 font-medium"
                >
                  Çıxış
                </button>
              </>
            ) : (
              <>
                <Link
                  to="/login"
                  onClick={() => setMenuOpen(false)}
                  className="py-2 px-3 rounded-xl border border-borderwarm text-center font-medium"
                >
                  Daxil ol
                </Link>
                <Link
                  to="/register"
                  onClick={() => setMenuOpen(false)}
                  className="py-2 px-3 rounded-xl bg-forest text-white text-center font-medium"
                >
                  Qeydiyyat
                </Link>
              </>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
