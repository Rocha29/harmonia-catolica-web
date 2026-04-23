'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';

const navItems = [
  { href: '/dashboard', icon: '⊞', label: 'Início' },
  { href: '/calendario', icon: '📅', label: 'Calendário' },
  { href: '/biblioteca', icon: '🎵', label: 'Biblioteca' },
  { href: '/setlists', icon: '📋', label: 'Setlists' },
];

export default function Sidebar() {
  const pathname = usePathname();
  const router = useRouter();

  return (
    <aside style={{ background: 'var(--sidebar-bg)', borderRight: '1px solid var(--sidebar-border)' }}
      className="w-60 min-h-screen flex flex-col shrink-0">

      {/* Logo */}
      <div className="px-6 py-5 border-b" style={{ borderColor: 'var(--sidebar-border)' }}>
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg flex items-center justify-center text-sm font-bold"
            style={{ background: 'var(--primary)' }}>
            ♪
          </div>
          <div>
            <p className="text-white font-bold text-sm leading-tight">Harmonia</p>
            <p className="text-xs leading-tight" style={{ color: 'var(--accent)' }}>Católica</p>
          </div>
        </div>
      </div>

      {/* Nav */}
      <nav className="flex-1 px-3 py-4 space-y-0.5">
        <p className="text-xs font-semibold uppercase tracking-widest px-3 mb-3" style={{ color: '#4B5563' }}>
          Menu
        </p>
        {navItems.map((item) => {
          const ativo = pathname === item.href || pathname.startsWith(item.href + '/');
          return (
            <Link key={item.href} href={item.href}
              className="flex items-center gap-3 px-3 py-2.5 rounded-lg transition-all text-sm font-medium"
              style={{
                background: ativo ? 'var(--sidebar-active)' : 'transparent',
                color: ativo ? '#FFFFFF' : '#9CA3AF',
                borderLeft: ativo ? '3px solid var(--accent)' : '3px solid transparent',
              }}
            >
              <span className="text-base w-5 text-center">{item.icon}</span>
              <span>{item.label}</span>
            </Link>
          );
        })}
      </nav>

      {/* Rodapé */}
      <div className="px-3 pb-4 border-t pt-4" style={{ borderColor: 'var(--sidebar-border)' }}>
        <button onClick={() => { localStorage.removeItem('token'); router.push('/login'); }}
          className="flex items-center gap-3 px-3 py-2.5 rounded-lg w-full text-sm transition-all"
          style={{ color: '#6B7280' }}
          onMouseEnter={e => (e.currentTarget.style.color = '#F87171')}
          onMouseLeave={e => (e.currentTarget.style.color = '#6B7280')}
        >
          <span className="text-base w-5 text-center">→</span>
          <span>Sair</span>
        </button>
      </div>
    </aside>
  );
}
