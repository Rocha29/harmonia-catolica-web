'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { LayoutDashboard, Music, CalendarDays, ListMusic, Sparkles, LogOut, Users, RotateCcw } from 'lucide-react';
import { apiFetch } from '@/lib/api';

const navItems = [
  { href: '/dashboard',  icon: LayoutDashboard, label: 'Início' },
  { href: '/calendario', icon: CalendarDays,     label: 'Calendário' },
  { href: '/biblioteca', icon: Music,            label: 'Biblioteca' },
  { href: '/setlists',   icon: ListMusic,        label: 'Setlists' },
  { href: '/ensaio',     icon: RotateCcw,         label: 'Ensaios' },
  { href: '/comunidade', icon: Users,            label: 'Comunidade' },
];

export default function Sidebar() {
  const pathname = usePathname();
  const router = useRouter();
  const [usuario, setUsuario] = useState<{ nome?: string; perfilMissa?: string } | null>(null);

  useEffect(() => {
    apiFetch('/api/auth/me').then(r => r.json()).then(d => setUsuario(d.usuario)).catch(() => {});
  }, []);

  return (
    <aside className="w-60 min-h-screen flex flex-col shrink-0 pb-4"
      style={{ background: 'var(--sidebar-bg)', borderRight: '1px solid var(--sidebar-border)' }}>

      {/* Logo */}
      <div className="px-5 py-5 border-b" style={{ borderColor: 'var(--sidebar-border)' }}>
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl flex items-center justify-center shadow-lg"
            style={{ background: 'var(--primary)', boxShadow: '0 0 16px rgba(27,79,155,0.4)' }}>
            <Sparkles size={18} className="text-white" />
          </div>
          <div>
            <p className="text-white font-black text-base leading-none uppercase tracking-tight">Harmonia</p>
            <p className="text-[10px] font-bold tracking-[0.2em] uppercase" style={{ color: 'var(--accent)' }}>Católica</p>
          </div>
        </div>
      </div>

      {/* Nav */}
      <nav className="flex-1 px-3 pt-5 space-y-0.5">
        <p className="text-[10px] font-bold uppercase tracking-widest px-3 mb-3" style={{ color: '#374151' }}>Menu</p>
        {navItems.map(({ href, icon: Icon, label }) => {
          const ativo = pathname === href || pathname.startsWith(href + '/');
          return (
            <Link key={href} href={href}
              className="flex items-center gap-3 px-3 py-2.5 rounded-lg transition-all text-sm font-medium"
              style={{
                background: ativo ? 'var(--sidebar-active)' : 'transparent',
                color: ativo ? '#FFFFFF' : '#9CA3AF',
                borderLeft: ativo ? '3px solid var(--accent)' : '3px solid transparent',
              }}>
              <Icon size={18} />
              <span>{label}</span>
            </Link>
          );
        })}
      </nav>

      {/* Upgrade CTA */}
      <div className="mx-3 mb-3 p-3 rounded-xl border" style={{ background: 'rgba(27,79,155,0.15)', borderColor: 'rgba(27,79,155,0.3)' }}>
        <p className="text-xs font-bold mb-2" style={{ color: '#93C5FD' }}>Plano Gratuito</p>
        <button className="w-full py-1.5 rounded-lg text-xs font-black text-white transition hover:opacity-90"
          style={{ background: 'var(--primary)' }}>
          UPGRADE PRO
        </button>
      </div>

      {/* Perfil + sair */}
      <div className="mx-3 pt-3 border-t" style={{ borderColor: 'var(--sidebar-border)' }}>
        <div className="flex items-center gap-2 px-2 py-2 rounded-lg mb-1">
          <div className="w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold text-white shrink-0 overflow-hidden"
            style={{ background: 'var(--primary)', border: '2px solid rgba(201,168,76,0.5)' }}>
            {usuario?.nome?.charAt(0) || '?'}
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-white text-xs font-semibold truncate">{usuario?.nome || '...'}</p>
            <p className="text-[10px] capitalize truncate" style={{ color: '#6B7280' }}>
              {usuario?.perfilMissa === 'solene' ? 'Perfil Solene' : usuario?.perfilMissa === 'carismatico' ? 'Perfil Carismático' : ''}
            </p>
          </div>
        </div>
        <button onClick={() => { localStorage.removeItem('token'); router.push('/login'); }}
          className="flex items-center gap-3 px-3 py-2 rounded-lg w-full text-sm transition-colors"
          style={{ color: '#6B7280' }}
          onMouseEnter={e => (e.currentTarget.style.color = '#F87171')}
          onMouseLeave={e => (e.currentTarget.style.color = '#6B7280')}>
          <LogOut size={16} />
          <span>Sair</span>
        </button>
      </div>
    </aside>
  );
}
