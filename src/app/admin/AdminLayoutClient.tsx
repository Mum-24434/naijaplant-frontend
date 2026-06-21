'use client';
import { useEffect, useState } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import Link from 'next/link';
import { motion } from 'framer-motion';
import {
  Leaf, LayoutDashboard, FlaskConical, Users, Upload,
  Cpu, BarChart2, Menu, X, LogOut, ChevronRight, Shield
} from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import toast from 'react-hot-toast';

const NAV_ITEMS = [
  { href: '/admin', label: 'Dashboard', icon: LayoutDashboard },
  { href: '/admin/plants', label: 'Plants', icon: Leaf },
  { href: '/admin/users', label: 'Users', icon: Users },
  { href: '/admin/uploads', label: 'Uploads', icon: Upload },
  { href: '/admin/models', label: 'Models', icon: Cpu },
];

export default function AdminLayoutClient({ children }: { children: React.ReactNode }) {
  const { user, isLoading, isAdmin, logout } = useAuth();
  const router = useRouter();
  const pathname = usePathname();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  useEffect(() => {
    if (!isLoading && (!user || !isAdmin)) {
      router.push('/login');
    }
  }, [isLoading, user, isAdmin, router]);

  const handleLogout = async () => {
    await logout();
    toast.success('Signed out');
    router.push('/');
  };

  if (isLoading || !isAdmin) {
    return (
      <div className="min-h-screen bg-forest-mesh flex items-center justify-center">
        <Leaf className="w-10 h-10 text-forest-400 animate-pulse" />
      </div>
    );
  }

  const Sidebar = () => (
    <div className="flex flex-col h-full">
      {/* Logo */}
      <div className="p-6 border-b border-forest-800/50">
        <div className="flex items-center gap-2">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-forest-400 to-forest-600 flex items-center justify-center">
            <Shield className="w-5 h-5 text-white" />
          </div>
          <div>
            <div className="font-display font-bold text-sm text-gradient">NaijaPlant</div>
            <div className="text-forest-600 text-xs">Admin Panel</div>
          </div>
        </div>
      </div>

      {/* Nav */}
      <nav className="flex-1 p-4 space-y-1">
        {NAV_ITEMS.map(item => {
          const active = pathname === item.href || (item.href !== '/admin' && pathname.startsWith(item.href));
          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={() => setSidebarOpen(false)}
              className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all duration-150 group ${
                active
                  ? 'bg-forest-700/60 text-forest-100'
                  : 'text-forest-400 hover:text-forest-200 hover:bg-forest-800/40'
              }`}
            >
              <item.icon className={`w-4 h-4 ${active ? 'text-forest-300' : 'text-forest-600 group-hover:text-forest-400'}`} />
              {item.label}
              {active && <ChevronRight className="w-3 h-3 ml-auto text-forest-500" />}
            </Link>
          );
        })}
      </nav>

      {/* User */}
      <div className="p-4 border-t border-forest-800/50">
        <div className="flex items-center gap-3 mb-3">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-forest-500 to-forest-700 flex items-center justify-center text-xs font-bold text-white">
            {user?.name.charAt(0).toUpperCase()}
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-forest-200 text-xs font-medium truncate">{user?.name}</p>
            <p className="text-forest-600 text-xs truncate">{user?.email}</p>
          </div>
        </div>
        <button
          onClick={handleLogout}
          className="flex items-center gap-2 w-full px-3 py-2 rounded-xl text-sm text-red-400 hover:bg-red-900/20 transition-colors"
        >
          <LogOut className="w-4 h-4" />
          Sign Out
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-forest-mesh flex">
      {/* Desktop sidebar */}
      <aside className="hidden lg:flex flex-col w-56 flex-shrink-0 glass-card-dark border-r border-forest-800/50 min-h-screen sticky top-0">
        <Sidebar />
      </aside>

      {/* Mobile sidebar overlay */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-40 bg-forest-950/80 backdrop-blur-sm lg:hidden"
          onClick={() => setSidebarOpen(false)}
        >
          <motion.aside
            initial={{ x: -280 }}
            animate={{ x: 0 }}
            exit={{ x: -280 }}
            className="w-56 h-full glass-card-dark border-r border-forest-800/50"
            onClick={e => e.stopPropagation()}
          >
            <Sidebar />
          </motion.aside>
        </div>
      )}

      {/* Main content */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Mobile topbar */}
        <header className="lg:hidden sticky top-0 z-30 nav-glass px-4 h-14 flex items-center gap-3">
          <button onClick={() => setSidebarOpen(true)} className="text-forest-400">
            <Menu className="w-6 h-6" />
          </button>
          <span className="font-display font-bold text-sm text-gradient">Admin Panel</span>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8">
          {children}
        </main>
      </div>
    </div>
  );
}
