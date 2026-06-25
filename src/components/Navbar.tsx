'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { Menu, X, Trophy, Newspaper, ShieldAlert, LogOut, LogIn, Flame } from 'lucide-react';
import { getSession, logout, UserSession } from '@/lib/auth';

export default function Navbar() {
  const [isOpen, setIsOpen] = useState(false);
  const [session, setSession] = useState<UserSession | null>(null);
  const pathname = usePathname();
  const router = useRouter();

  useEffect(() => {
    const checkSession = async () => {
      const activeSession = await getSession();
      setSession(activeSession);
    };
    checkSession();
  }, [pathname]);

  const handleLogout = async () => {
    await logout();
    setSession(null);
    router.push('/');
  };

  const navLinks = [
    { name: 'Dashboard', href: '/', icon: Flame },
    { name: 'Match Center', href: '/matches', icon: Trophy },
    { name: 'News & Patches', href: '/news', icon: Newspaper },
  ];

  return (
    <nav className="sticky top-0 z-50 bg-obsidian/95 border-b border-metallic/60 backdrop-blur-md">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo Section */}
          <div className="flex items-center">
            <Link href="/" className="flex items-center space-x-2 group">
              <span className="text-xl font-black tracking-wider text-white uppercase flex items-center gap-1.5">
                <span className="text-neon-cyan text-glow-cyan">BERITA</span>
                <span className="text-mythic-gold text-glow-gold bg-metallic/40 px-2 py-0.5 rounded border border-mythic-gold/20">MLBB</span>
              </span>
            </Link>
          </div>

          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center space-x-6">
            {navLinks.map((link) => {
              const Icon = link.icon;
              const isActive = pathname === link.href;
              return (
                <Link
                  key={link.name}
                  href={link.href}
                  className={`flex items-center space-x-2 px-3 py-2 rounded-md text-sm font-semibold transition-all duration-200 ${
                    isActive
                      ? 'text-neon-cyan bg-metallic/40 border border-neon-cyan/20'
                      : 'text-silver hover:text-white hover:bg-metallic/20'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  <span>{link.name}</span>
                </Link>
              );
            })}

            {/* Admin panel link if logged in as admin/editor */}
            {session && (session.role === 'admin' || session.role === 'editor') && (
              <Link
                href="/admin"
                className={`flex items-center space-x-2 px-3 py-2 rounded-md text-sm font-semibold transition-all duration-200 ${
                  pathname.startsWith('/admin')
                    ? 'text-mythic-gold bg-metallic/40 border border-mythic-gold/20'
                    : 'text-silver hover:text-mythic-gold hover:bg-metallic/20'
                }`}
              >
                <ShieldAlert className="w-4 h-4 text-mythic-gold" />
                <span>Admin Panel</span>
              </Link>
            )}
          </div>

          {/* Auth Widget */}
          <div className="hidden md:flex items-center space-x-4">
            {session ? (
              <div className="flex items-center space-x-3 bg-metallic/35 px-3 py-1.5 rounded-lg border border-metallic/80">
                <div className="text-right">
                  <p className="text-xs text-silver">Welcome,</p>
                  <p className="text-sm font-bold text-white leading-none">{session.username}</p>
                </div>
                <button
                  onClick={handleLogout}
                  className="p-1.5 text-silver hover:text-red-400 hover:bg-metallic/50 rounded-md transition-colors"
                  title="Logout"
                >
                  <LogOut className="w-4 h-4" />
                </button>
              </div>
            ) : (
              <Link
                href="/admin"
                className="flex items-center space-x-2 px-4 py-2 text-sm font-bold rounded-lg border border-neon-cyan text-neon-cyan hover:bg-neon-cyan/10 transition-all duration-200"
              >
                <LogIn className="w-4 h-4" />
                <span>Portal Login</span>
              </Link>
            )}
          </div>

          {/* Mobile hamburger menu button */}
          <div className="md:hidden">
            <button
              onClick={() => setIsOpen(!isOpen)}
              className="inline-flex items-center justify-center p-2 rounded-md text-silver hover:text-white hover:bg-metallic/45 focus:outline-none"
            >
              {isOpen ? <X className="h-6 h-6" /> : <Menu className="h-6 h-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Menu */}
      {isOpen && (
        <div className="md:hidden bg-obsidian border-b border-metallic/60">
          <div className="px-2 pt-2 pb-3 space-y-1 sm:px-3">
            {navLinks.map((link) => {
              const Icon = link.icon;
              const isActive = pathname === link.href;
              return (
                <Link
                  key={link.name}
                  href={link.href}
                  onClick={() => setIsOpen(false)}
                  className={`flex items-center space-x-3 px-4 py-3 rounded-md text-base font-semibold ${
                    isActive
                      ? 'text-neon-cyan bg-metallic/50 border border-neon-cyan/20'
                      : 'text-silver hover:text-white hover:bg-metallic/20'
                  }`}
                >
                  <Icon className="w-5 h-5" />
                  <span>{link.name}</span>
                </Link>
              );
            })}

            {session && (session.role === 'admin' || session.role === 'editor') && (
              <Link
                href="/admin"
                onClick={() => setIsOpen(false)}
                className={`flex items-center space-x-3 px-4 py-3 rounded-md text-base font-semibold ${
                  pathname.startsWith('/admin')
                    ? 'text-mythic-gold bg-metallic/50 border border-mythic-gold/20'
                    : 'text-silver hover:text-mythic-gold hover:bg-metallic/20'
                }`}
              >
                <ShieldAlert className="w-5 h-5 text-mythic-gold" />
                <span>Admin Panel</span>
              </Link>
            )}

            <div className="border-t border-metallic/40 my-2 pt-2 px-4">
              {session ? (
                <div className="flex items-center justify-between py-2">
                  <div>
                    <p className="text-xs text-silver">Logged in as</p>
                    <p className="text-sm font-bold text-white">{session.username}</p>
                  </div>
                  <button
                    onClick={() => {
                      handleLogout();
                      setIsOpen(false);
                    }}
                    className="flex items-center space-x-2 text-sm font-bold text-red-400 hover:text-red-300"
                  >
                    <LogOut className="w-4 h-4" />
                    <span>Sign Out</span>
                  </button>
                </div>
              ) : (
                <Link
                  href="/admin"
                  onClick={() => setIsOpen(false)}
                  className="flex items-center justify-center space-x-2 w-full py-2.5 text-sm font-bold rounded-lg border border-neon-cyan text-neon-cyan hover:bg-neon-cyan/10 transition-colors"
                >
                  <LogIn className="w-4 h-4" />
                  <span>Portal Login</span>
                </Link>
              )}
            </div>
          </div>
        </div>
      )}
    </nav>
  );
}
