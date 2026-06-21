'use client';
import Link from 'next/link';
import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Leaf, Menu, X, Sun, Moon, Globe, LogOut, User, LayoutDashboard, Shield } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { useTheme } from '@/context/ThemeContext';
import { useLanguage, LANGUAGE_NAMES, Language } from '@/context/LanguageContext';
import { useRouter } from 'next/navigation';
import toast from 'react-hot-toast';

export default function Navbar() {
  const { user, logout, isAdmin } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const { lang, setLang, t } = useLanguage();
  const [menuOpen, setMenuOpen] = useState(false);
  const [langOpen, setLangOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const router = useRouter();

  const handleLogout = async () => {
    await logout();
    toast.success('Signed out successfully');
    router.push('/');
  };

  return (
    <nav className="nav-glass sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <Link href="/" className="flex items-center gap-2 group">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-forest-400 to-forest-600 flex items-center justify-center shadow-leaf">
              <Leaf className="w-5 h-5 text-white" />
            </div>
            <span className="font-display font-bold text-xl text-gradient">NaijaPlant AI</span>
          </Link>

          {/* Desktop Nav */}
          <div className="hidden md:flex items-center gap-6">
            <Link href="/" className="text-forest-300 hover:text-forest-100 transition-colors text-sm font-medium">
              {t('nav.home')}
            </Link>
            <Link href="/identify" className="text-forest-300 hover:text-forest-100 transition-colors text-sm font-medium">
              {t('nav.identify')}
            </Link>
            <Link href="/plants" className="text-forest-300 hover:text-forest-100 transition-colors text-sm font-medium">
              {t('nav.plants')}
            </Link>
          </div>

          {/* Right controls */}
          <div className="hidden md:flex items-center gap-3">
            {/* Language switcher */}
            <div className="relative">
              <button
                onClick={() => setLangOpen(!langOpen)}
                className="flex items-center gap-1 text-forest-300 hover:text-forest-100 px-3 py-2 rounded-lg hover:bg-forest-800/50 transition-all text-sm"
              >
                <Globe className="w-4 h-4" />
                <span>{lang.toUpperCase()}</span>
              </button>
              <AnimatePresence>
                {langOpen && (
                  <motion.div
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 8 }}
                    className="absolute right-0 top-full mt-2 glass-card-dark py-1 min-w-[140px]"
                  >
                    {(Object.entries(LANGUAGE_NAMES) as [Language, string][]).map(([code, name]) => (
                      <button
                        key={code}
                        onClick={() => { setLang(code); setLangOpen(false); }}
                        className={`w-full text-left px-4 py-2 text-sm transition-colors ${
                          lang === code
                            ? 'text-forest-300 bg-forest-800/50'
                            : 'text-forest-400 hover:text-forest-200 hover:bg-forest-800/30'
                        }`}
                      >
                        {name}
                      </button>
                    ))}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Theme toggle */}
            <button
              onClick={toggleTheme}
              className="p-2 rounded-lg text-forest-300 hover:text-forest-100 hover:bg-forest-800/50 transition-all"
            >
              {theme === 'dark' ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
            </button>

            {/* Auth buttons / User menu */}
            {user ? (
              <div className="relative">
                <button
                  onClick={() => setUserMenuOpen(!userMenuOpen)}
                  className="flex items-center gap-2 px-3 py-2 rounded-xl glass-card hover:bg-forest-800/30 transition-all"
                >
                  <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-forest-400 to-forest-600 flex items-center justify-center text-xs font-bold text-white">
                    {user.name.charAt(0).toUpperCase()}
                  </div>
                  <span className="text-sm text-forest-200 font-medium">{user.name.split(' ')[0]}</span>
                </button>
                <AnimatePresence>
                  {userMenuOpen && (
                    <motion.div
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: 8 }}
                      className="absolute right-0 top-full mt-2 glass-card-dark py-1 min-w-[180px]"
                    >
                      <Link
                        href="/dashboard"
                        onClick={() => setUserMenuOpen(false)}
                        className="flex items-center gap-2 px-4 py-2 text-sm text-forest-300 hover:text-forest-100 hover:bg-forest-800/30 transition-colors"
                      >
                        <LayoutDashboard className="w-4 h-4" />
                        {t('nav.dashboard')}
                      </Link>
                      {isAdmin && (
                        <Link
                          href="/admin"
                          onClick={() => setUserMenuOpen(false)}
                          className="flex items-center gap-2 px-4 py-2 text-sm text-forest-300 hover:text-forest-100 hover:bg-forest-800/30 transition-colors"
                        >
                          <Shield className="w-4 h-4" />
                          {t('nav.adminPanel')}
                        </Link>
                      )}
                      <hr className="border-forest-800 my-1" />
                      <button
                        onClick={handleLogout}
                        className="flex items-center gap-2 w-full px-4 py-2 text-sm text-red-400 hover:text-red-300 hover:bg-red-900/20 transition-colors"
                      >
                        <LogOut className="w-4 h-4" />
                        {t('nav.logout')}
                      </button>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            ) : (
              <div className="flex items-center gap-2">
                <Link href="/login" className="btn-ghost text-sm px-4 py-2">
                  {t('nav.login')}
                </Link>
                <Link href="/register" className="btn-primary text-sm px-4 py-2">
                  {t('nav.register')}
                </Link>
              </div>
            )}
          </div>

          {/* Mobile menu btn */}
          <button
            onClick={() => setMenuOpen(!menuOpen)}
            className="md:hidden p-2 text-forest-300 hover:text-forest-100"
          >
            {menuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>
      </div>

      {/* Mobile menu */}
      <AnimatePresence>
        {menuOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="md:hidden border-t border-forest-800/50"
          >
            <div className="px-4 py-4 space-y-2">
              <Link href="/" onClick={() => setMenuOpen(false)} className="block px-3 py-2 text-forest-300 hover:text-forest-100 rounded-lg hover:bg-forest-800/30">
                {t('nav.home')}
              </Link>
              <Link href="/identify" onClick={() => setMenuOpen(false)} className="block px-3 py-2 text-forest-300 hover:text-forest-100 rounded-lg hover:bg-forest-800/30">
                {t('nav.identify')}
              </Link>
              <Link href="/plants" onClick={() => setMenuOpen(false)} className="block px-3 py-2 text-forest-300 hover:text-forest-100 rounded-lg hover:bg-forest-800/30">
                {t('nav.plants')}
              </Link>
              <hr className="border-forest-800" />
              <div className="flex items-center gap-3 px-3 py-2">
                <button onClick={toggleTheme} className="p-2 text-forest-300 hover:text-forest-100">
                  {theme === 'dark' ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
                </button>
                {(['en','yo','ha','ig'] as Language[]).map(code => (
                  <button
                    key={code}
                    onClick={() => setLang(code)}
                    className={`px-2 py-1 rounded text-xs font-medium ${lang === code ? 'bg-forest-700 text-forest-200' : 'text-forest-400'}`}
                  >
                    {code.toUpperCase()}
                  </button>
                ))}
              </div>
              {user ? (
                <>
                  <Link href="/dashboard" onClick={() => setMenuOpen(false)} className="block px-3 py-2 text-forest-300 hover:text-forest-100 rounded-lg hover:bg-forest-800/30">
                    {t('nav.dashboard')}
                  </Link>
                  {isAdmin && (
                    <Link href="/admin" onClick={() => setMenuOpen(false)} className="block px-3 py-2 text-forest-300 hover:text-forest-100 rounded-lg hover:bg-forest-800/30">
                      {t('nav.adminPanel')}
                    </Link>
                  )}
                  <button onClick={handleLogout} className="block w-full text-left px-3 py-2 text-red-400 rounded-lg hover:bg-red-900/20">
                    {t('nav.logout')}
                  </button>
                </>
              ) : (
                <div className="flex flex-col gap-2 pt-2">
                  <Link href="/login" onClick={() => setMenuOpen(false)} className="btn-ghost text-center text-sm">
                    {t('nav.login')}
                  </Link>
                  <Link href="/register" onClick={() => setMenuOpen(false)} className="btn-primary text-center text-sm">
                    {t('nav.register')}
                  </Link>
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </nav>
  );
}
