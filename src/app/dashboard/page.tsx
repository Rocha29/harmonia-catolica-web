'use client';

import { useEffect, useState } from 'react';
import AppLayout from '@/components/AppLayout';
import { apiFetch } from '@/lib/api';
import Link from 'next/link';

type Canto = { id: string; titulo: string; compositor: string; estilo: string; momentoMissa: string; tom: string };
type DiaLiturgico = { titulo?: string; tempoLiturgico?: string; cor?: string; ciclo?: string };

const TEMPO_LABELS: Record<string, string> = {
  comum: 'Tempo Comum', quaresma: 'Quaresma', pascoa: 'Páscoa',
  advento: 'Advento', natal: 'Natal', pentecostes: 'Pentecostes',
};

const COR_LITURGICA: Record<string, { dot: string; label: string }> = {
  verde:    { dot: '#16A34A', label: 'Verde' },
  roxo:     { dot: '#7C3AED', label: 'Roxo' },
  vermelho: { dot: '#DC2626', label: 'Vermelho' },
  branco:   { dot: '#9CA3AF', label: 'Branco' },
  rosa:     { dot: '#EC4899', label: 'Rosa' },
};

export default function DashboardPage() {
  const [usuario, setUsuario] = useState<any>(null);
  const [totalCantos, setTotalCantos] = useState(0);
  const [totalSetlists, setTotalSetlists] = useState(0);
  const [cantosRecentes, setCantosRecentes] = useState<Canto[]>([]);
  const [diaLiturgico, setDiaLiturgico] = useState<DiaLiturgico | null>(null);
  const dataHoje = new Date().toLocaleDateString('pt-BR', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });

  useEffect(() => {
    apiFetch('/api/auth/me').then(r => r.json()).then(d => setUsuario(d.usuario));
    apiFetch('/api/cantos?limit=6&page=1').then(r => r.json()).then(d => {
      if (d.success) { setTotalCantos(d.total); setCantosRecentes(d.dados); }
    });
    apiFetch('/api/setlists?limit=1').then(r => r.json()).then(d => {
      if (d.success) setTotalSetlists(d.total);
    });
    const hoje = new Date().toISOString().split('T')[0];
    apiFetch(`/api/calendario/dia/${hoje}`).then(r => r.json()).then(d => {
      if (d.success) setDiaLiturgico(d.dados);
    }).catch(() => {});
  }, []);

  const corLit = COR_LITURGICA[diaLiturgico?.cor || ''];

  return (
    <AppLayout>
      <div className="p-8 max-w-6xl">

        {/* Hero — dia litúrgico (inspirado em musicasparamissa.com.br) */}
        <div className="rounded-2xl p-6 mb-8 relative overflow-hidden"
          style={{ background: 'linear-gradient(135deg, var(--primary) 0%, #0d3272 100%)' }}>
          <div className="relative z-10">
            <p className="text-blue-200 text-sm mb-1 capitalize">{dataHoje}</p>
            <h1 className="text-white text-2xl font-bold mb-1">
              {diaLiturgico?.titulo || 'Liturgia do Dia'}
            </h1>
            <div className="flex items-center gap-3 mt-2">
              {corLit && (
                <span className="flex items-center gap-1.5 text-sm text-blue-100">
                  <span className="w-2.5 h-2.5 rounded-full inline-block" style={{ background: corLit.dot }} />
                  {corLit.label}
                </span>
              )}
              {diaLiturgico?.tempoLiturgico && (
                <span className="text-sm text-blue-200">
                  {TEMPO_LABELS[diaLiturgico.tempoLiturgico] || diaLiturgico.tempoLiturgico}
                </span>
              )}
              {diaLiturgico?.ciclo && (
                <span className="text-sm text-blue-200">Ciclo {diaLiturgico.ciclo}</span>
              )}
            </div>
            <div className="flex gap-3 mt-5">
              <Link href="/calendario"
                className="px-4 py-2 rounded-lg text-sm font-semibold text-white transition"
                style={{ background: 'rgba(255,255,255,0.15)' }}>
                Ver calendário →
              </Link>
              <Link href="/setlists"
                className="px-4 py-2 rounded-lg text-sm font-semibold transition"
                style={{ background: 'var(--accent)', color: '#1a1a1a' }}>
                + Nova setlist
              </Link>
            </div>
          </div>
          {/* Decoração */}
          <div className="absolute right-6 top-4 text-8xl opacity-10 select-none">♪</div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-3 gap-4 mb-8">
          {[
            { label: 'Cantos disponíveis', value: totalCantos, icon: '🎵', href: '/biblioteca' },
            { label: 'Minhas setlists', value: totalSetlists, icon: '📋', href: '/setlists' },
            { label: 'Perfil', value: usuario?.perfilMissa || '—', icon: '👤', href: '/dashboard', capitalize: true },
          ].map((s) => (
            <Link key={s.label} href={s.href}
              className="rounded-xl p-5 border transition hover:shadow-md group"
              style={{ background: 'var(--card-bg)', borderColor: 'var(--border)' }}>
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-2xl font-bold mb-0.5 group-hover:text-blue-600 transition"
                    style={{ color: 'var(--text)', textTransform: s.capitalize ? 'capitalize' : undefined }}>
                    {s.value}
                  </p>
                  <p className="text-sm" style={{ color: 'var(--text-muted)' }}>{s.label}</p>
                </div>
                <span className="text-2xl">{s.icon}</span>
              </div>
            </Link>
          ))}
        </div>

        {/* Cantos recentes (carrossel inspirado em Cifra Club / Letras) */}
        {cantosRecentes.length > 0 && (
          <div>
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-bold text-lg" style={{ color: 'var(--text)' }}>Cantos da biblioteca</h2>
              <Link href="/biblioteca" className="text-sm font-medium hover:underline" style={{ color: 'var(--primary)' }}>
                Ver todos →
              </Link>
            </div>
            <div className="grid grid-cols-3 gap-3">
              {cantosRecentes.map((c) => (
                <Link key={c.id} href="/biblioteca"
                  className="rounded-xl p-4 border transition hover:shadow-md hover:border-blue-200 group"
                  style={{ background: 'var(--card-bg)', borderColor: 'var(--border)' }}>
                  <div className="w-10 h-10 rounded-lg flex items-center justify-center text-lg mb-3"
                    style={{ background: c.estilo === 'solene' ? 'var(--solene-bg)' : 'var(--carismatico-bg)' }}>
                    🎵
                  </div>
                  <p className="font-semibold text-sm leading-tight mb-1 group-hover:text-blue-600 transition"
                    style={{ color: 'var(--text)' }}>
                    {c.titulo}
                  </p>
                  <p className="text-xs" style={{ color: 'var(--text-muted)' }}>{c.compositor}</p>
                  <div className="flex items-center justify-between mt-3">
                    <span className="text-xs px-2 py-0.5 rounded-full font-medium"
                      style={{
                        background: c.estilo === 'solene' ? 'var(--solene-bg)' : 'var(--carismatico-bg)',
                        color: c.estilo === 'solene' ? 'var(--solene)' : 'var(--carismatico)',
                      }}>
                      {c.estilo === 'solene' ? 'Solene' : 'Carismático'}
                    </span>
                    {c.tom && <span className="text-xs" style={{ color: 'var(--text-muted)' }}>Tom {c.tom}</span>}
                  </div>
                </Link>
              ))}
            </div>
          </div>
        )}
      </div>
    </AppLayout>
  );
}
