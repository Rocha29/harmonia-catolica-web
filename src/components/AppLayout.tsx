'use client';

import { useEffect, useState } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import { LayoutDashboard, Music, CalendarDays, ListMusic, Users, RotateCcw } from 'lucide-react';
import Link from 'next/link';
import Sidebar from './Sidebar';
import { apiFetch } from '@/lib/api';

const PAGE_TITLES: Record<string, string> = {
  '/dashboard':  'Início',
  '/calendario': 'Calendário Litúrgico',
  '/biblioteca': 'Biblioteca de Cantos',
  '/setlists':   'Minhas Setlists',
  '/ensaio':     'Descoberta de Repertório',
  '/comunidade': 'Comunidade',
};

const mobileNav = [
  { href: '/dashboard',  icon: LayoutDashboard, label: 'Início' },
  { href: '/biblioteca', icon: Music,            label: 'Biblioteca' },
  { href: '/setlists',   icon: ListMusic,        label: 'Setlists' },
  { href: '/ensaio',     icon: RotateCcw,        label: 'Ensaios' },
  { href: '/comunidade', icon: Users,            label: 'Comunidade' },
];

export default function AppLayout({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const [verificado, setVerificado] = useState(false);

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (!token) { router.push('/login'); return; }
    apiFetch('/api/auth/me').then((res) => {
      if (!res.ok) { localStorage.removeItem('token'); router.push('/login'); }
      else setVerificado(true);
    });
  }, [router]);

  if (!verificado) {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ background: 'var(--page-bg)' }}>
        <p style={{ color: 'var(--text-muted)' }}>Carregando...</p>
      </div>
    );
  }

  const pageTitle = Object.entries(PAGE_TITLES).find(([k]) => pathname === k || pathname.startsWith(k + '/'))?.[1] ?? 'Harmonia Católica';

  return (
    <div className="flex min-h-screen" style={{ background: 'var(--page-bg)' }}>
      {/* Sidebar — hidden on mobile */}
      <div className="hidden md:block">
        <Sidebar />
      </div>

      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Top header */}
        <header className="h-14 flex items-center justify-between px-6 border-b shrink-0"
          style={{ background: 'var(--card-bg)', borderColor: 'var(--border)' }}>
          <h1 className="font-bold text-base" style={{ color: 'var(--text)' }}>{pageTitle}</h1>
          <div className="flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-bold"
            style={{ background: '#ECFDF5', color: '#065F46' }}>
            <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
            Liturgia em Tempo Real
          </div>
        </header>

        <main className="flex-1 overflow-auto pb-16 md:pb-0">{children}</main>
      </div>

      {/* Mobile bottom navigation */}
      <nav className="md:hidden fixed bottom-0 inset-x-0 z-50 flex border-t"
        style={{ background: 'var(--card-bg)', borderColor: 'var(--border)' }}>
        {mobileNav.map(({ href, icon: Icon, label }) => {
          const ativo = pathname === href || pathname.startsWith(href + '/');
          return (
            <Link key={href} href={href}
              className="flex-1 flex flex-col items-center justify-center py-2 gap-0.5 text-[10px] font-medium transition-colors"
              style={{ color: ativo ? 'var(--primary)' : '#9CA3AF' }}>
              <Icon size={20} />
              <span>{label}</span>
            </Link>
          );
        })}
      </nav>
    </div>
  );
}
