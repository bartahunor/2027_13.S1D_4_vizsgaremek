import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import { useState } from 'react'

export default function Navbar() {
  const { user, loading, signOut } = useAuth()
  const navigate = useNavigate()

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)

  async function handleSignOut() {
    const { error } = await signOut()

    if (error) {
      console.error('Hiba kijelentkezéskor:', error.message)
      return
    }

    setMobileMenuOpen(false)
    navigate('/')
  }

  const displayName = user?.user_metadata?.felhasznalonev ?? user?.email
  const initial = displayName ? displayName.charAt(0).toUpperCase() : '?'

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 glass-nav">

      <div className="max-w-7xl mx-auto px-4 sm:px-6 h-20 flex items-center justify-between">

        {/* LOGÓ */}
        <Link
          to="/"
          className="flex-shrink-0"
          onClick={() => setMobileMenuOpen(false)}
        >
          <img
            src="/only_logo.png"
            alt="Tudástér logo"
            className="h-10 sm:h-12 w-auto object-contain"
          />
        </Link>

        {/* ASZTALI MENÜ */}
        <div className="hidden md:flex items-center gap-8">

          <Link
            to="/subjects"
            className="text-slate-700 hover:text-primary font-medium transition-colors"
          >
            Tantárgyak
          </Link>

          <Link
            to="/tasktype"
            className="text-slate-700 hover:text-primary font-medium transition-colors"
          >
            Gyakorlás
          </Link>

          {loading ? null : user ? (
            <div className="flex items-center gap-5">

              <button
                onClick={handleSignOut}
                className="text-slate-700 hover:text-primary font-medium whitespace-nowrap transition-colors"
              >
                Kijelentkezés
              </button>

              <Link
                to="/profil"
                className="bg-primary text-white px-5 py-2.5 rounded-lg font-bold whitespace-nowrap hover:bg-primary/90 transition-all shadow-md max-w-[220px] truncate"
              >
                {displayName}
              </Link>

            </div>
          ) : (
            <Link
              to="/login"
              className="bg-slate-900 text-white px-6 py-2.5 rounded-lg font-bold whitespace-nowrap hover:bg-primary transition-all shadow-md"
            >
              Belépés
            </Link>
          )}

        </div>

        {/* HAMBURGER */}
        <button
          type="button"
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          className="md:hidden w-11 h-11 flex items-center justify-center rounded-xl text-primary hover:bg-primary/10"
        >
          <span className="material-symbols-outlined">
            {mobileMenuOpen ? 'close' : 'menu'}
          </span>
        </button>

      </div>

      {/* MOBIL MENÜ */}
      {mobileMenuOpen && (
        <div className="md:hidden bg-white border-t border-primary/10 shadow-lg">

          <div className="px-4 py-4 flex flex-col gap-2">

            {/* PROFIL – mobilon is felül, kiemelve */}
            {!loading && user && (
              <Link
                to="/profil"
                onClick={() => setMobileMenuOpen(false)}
                className="px-4 py-3 rounded-xl bg-primary text-white font-bold truncate"
              >
                {displayName}
              </Link>
            )}

            <Link
              to="/"
              onClick={() => setMobileMenuOpen(false)}
              className="px-4 py-3 rounded-xl text-slate-700 font-medium hover:bg-primary/10"
            >
              Tantárgyak
            </Link>

            <Link
              to="/gyakorlas"
              onClick={() => setMobileMenuOpen(false)}
              className="px-4 py-3 rounded-xl text-slate-700 font-medium hover:bg-primary/10"
            >
              Gyakorlás
            </Link>

            <div className="h-px bg-primary/10 my-2" />

            {loading ? null : user ? (
              <button
                onClick={handleSignOut}
                className="w-full px-4 py-3 rounded-xl text-slate-700 font-medium text-left hover:bg-primary/10"
              >
                Kijelentkezés
              </button>
            ) : (
              <Link
                to="/login"
                onClick={() => setMobileMenuOpen(false)}
                className="px-4 py-3 rounded-xl bg-slate-900 text-white font-bold text-center"
              >
                Belépés
              </Link>
            )}

          </div>

        </div>
      )}

    </nav>
  )
}