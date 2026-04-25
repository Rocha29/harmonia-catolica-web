'use client';

import { useEffect, useState } from 'react';
import AppLayout from '@/components/AppLayout';
import { apiFetch } from '@/lib/api';
import Link from 'next/link';
import { Trophy, MapPin, Calendar, ChevronRight, Activity, Zap, BookOpen } from 'lucide-react';
import LiturgiaModal, { type LiturgiaData } from '@/components/LiturgiaModal';

type Canto = { id: string; titulo: string; compositor: string; estilo: string; momentoMissa: string; tom: string };
type DiaLiturgico = { titulo?: string; tempoLiturgico?: string; cor?: string; ciclo?: string };
type MinisterioRanking = { id: string; nome: string; paroquia: string; pontos: number; ranking: number };
type EventoProximo = {
  id: string; titulo: string; data: string; local?: string;
  ministerio: { nome: string; paroquia: string };
};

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

function fmtData(iso: string) {
  return new Date(iso).toLocaleDateString('pt-BR', { day: '2-digit', month: 'short' });
}

export default function DashboardPage() {
  const [usuario, setUsuario] = useState<any>(null);
  const [totalCantos, setTotalCantos] = useState(0);
  const [totalSetlists, setTotalSetlists] = useState(0);
  const [cantosRecentes, setCantosRecentes] = useState<Canto[]>([]);
  const [diaLiturgico, setDiaLiturgico] = useState<DiaLiturgico | null>(null);
  const [ranking, setRanking] = useState<MinisterioRanking[]>([]);
  const [eventosProximos, setEventosProximos] = useState<EventoProximo[]>([]);
  const [saude, setSaude] = useState<{ dominada: number; geladeira: number; nova: number; estudando: number; total: number } | null>(null);
  const [deckPreview, setDeckPreview] = useState<{ titulo: string; status: string } | null>(null);
  const [liturgia, setLiturgia] = useState<LiturgiaData | null>(null);
  const [liturgiaAberta, setLiturgiaAberta] = useState(false);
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
    apiFetch('/api/ministerios/ranking').then(r => r.json()).then(d => {
      if (d.success) setRanking(d.dados.slice(0, 3));
    }).catch(() => {});
    apiFetch('/api/ministerios/eventos-proximos').then(r => r.json()).then(d => {
      if (d.success) setEventosProximos(d.dados.slice(0, 4));
    }).catch(() => {});
    apiFetch('/api/cantos/saude').then(r => r.json()).then(d => {
      if (d.success) setSaude(d.dados);
    }).catch(() => {});
    apiFetch('/api/cantos/deck').then(r => r.json()).then(d => {
      if (d.success && d.dados?.length > 0) setDeckPreview({ titulo: d.dados[0].titulo, status: d.dados[0].status });
    }).catch(() => {});
    fetch('https://liturgia.up.railway.app/')
      .then(r => r.json())
      .then(d => { if (d?.evangelho?.texto) setLiturgia(d); })
      .catch(() => {});
  }, []);

  const corLit = COR_LITURGICA[diaLiturgico?.cor || ''];
  const medalha = (r: number) => r === 1 ? '🥇' : r === 2 ? '🥈' : '🥉';

  return (
    <AppLayout>
      <div className="p-8 max-w-6xl">

        {/* Hero — dia litúrgico */}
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
            <div className="flex gap-3 mt-5 flex-wrap">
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
              {liturgia && (
                <button onClick={() => setLiturgiaAberta(true)}
                  className="flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold text-white transition hover:opacity-80"
                  style={{ background: 'rgba(255,255,255,0.18)', border: '1.5px solid rgba(255,255,255,0.3)' }}>
                  <BookOpen size={14} /> Leituras Completas
                </button>
              )}
            </div>
          </div>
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

        {/* V2: Saúde do Repertório + Flashcard preview */}
        {saude && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-8">
            {/* Saúde do Repertório */}
            <div className="rounded-xl border p-5" style={{ background: 'var(--card-bg)', borderColor: 'var(--border)' }}>
              <div className="flex items-center justify-between mb-4">
                <span className="font-bold text-sm flex items-center gap-2" style={{ color: 'var(--text)' }}>
                  <Activity size={15} style={{ color: 'var(--primary)' }} /> Saúde do Repertório
                </span>
                <Link href="/biblioteca" className="text-xs font-semibold hover:underline" style={{ color: 'var(--primary)' }}>
                  Ver biblioteca →
                </Link>
              </div>
              <div className="space-y-3">
                {[
                  { label: 'Dominadas',   key: 'dominada'  as const, color: '#16A34A' },
                  { label: 'Na geladeira', key: 'geladeira' as const, color: '#2563EB' },
                  { label: 'Novas',        key: 'nova'      as const, color: '#7C3AED' },
                  { label: 'Estudando',    key: 'estudando' as const, color: '#D97706' },
                ].map(({ label, key, color }) => {
                  const val = saude[key];
                  const pct = saude.total > 0 ? Math.round((val / saude.total) * 100) : 0;
                  return (
                    <div key={key}>
                      <div className="flex justify-between text-xs mb-1" style={{ color: 'var(--text-muted)' }}>
                        <span>{label}</span>
                        <span className="font-bold" style={{ color }}>{val}</span>
                      </div>
                      <div className="w-full h-1.5 rounded-full" style={{ background: 'var(--border)' }}>
                        <div className="h-full rounded-full transition-all" style={{ width: `${pct}%`, background: color }} />
                      </div>
                    </div>
                  );
                })}
              </div>
              <Link href="/ensaio"
                className="mt-4 w-full block text-center py-2 rounded-lg text-xs font-black uppercase tracking-wider transition hover:opacity-90"
                style={{ background: 'var(--primary-light)', color: 'var(--primary)' }}>
                Renovar Repertório →
              </Link>
            </div>

            {/* Flashcard preview */}
            <div className="rounded-xl border p-5 flex flex-col" style={{ background: 'var(--card-bg)', borderColor: 'var(--border)' }}>
              <div className="flex items-center justify-between mb-4">
                <span className="font-bold text-sm flex items-center gap-2" style={{ color: 'var(--text)' }}>
                  <Zap size={15} style={{ color: 'var(--accent)' }} /> Flashcards de Ensaio
                </span>
                <Link href="/ensaio" className="text-xs font-semibold hover:underline" style={{ color: 'var(--primary)' }}>
                  Abrir deck →
                </Link>
              </div>
              {deckPreview ? (
                <div className="flex-1 flex flex-col justify-between">
                  <div className="flex items-center gap-3 p-4 rounded-xl" style={{ background: 'var(--page-bg)', border: '1px solid var(--border-light)' }}>
                    <div className="w-10 h-10 rounded-full flex items-center justify-center text-lg shrink-0"
                      style={{ background: 'var(--primary-light)' }}>
                      🎵
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-bold text-sm truncate" style={{ color: 'var(--text)' }}>{deckPreview.titulo}</p>
                      <p className="text-[10px] mt-0.5" style={{ color: 'var(--text-muted)' }}>
                        {deckPreview.status === 'nova' ? 'Nunca tocada pelo ministério' : 'Precisa ser reaquecida'}
                      </p>
                    </div>
                    <ChevronRight size={18} style={{ color: 'var(--text-muted)' }} />
                  </div>
                  <Link href="/ensaio"
                    className="mt-4 w-full block text-center py-2.5 rounded-xl text-sm font-black text-white transition hover:opacity-90"
                    style={{ background: 'var(--primary)' }}>
                    Iniciar Deck ✦
                  </Link>
                </div>
              ) : (
                <div className="flex-1 flex flex-col items-center justify-center gap-2 text-center py-4">
                  <p className="text-2xl">🎉</p>
                  <p className="font-bold text-sm" style={{ color: 'var(--text)' }}>Repertório em dia!</p>
                  <p className="text-xs" style={{ color: 'var(--text-muted)' }}>Todas as músicas já estão dominadas.</p>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Comunidade: Ranking + Eventos */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
          {/* Top 3 Ranking */}
          <div className="rounded-xl border overflow-hidden" style={{ background: 'var(--card-bg)', borderColor: 'var(--border)' }}>
            <div className="px-5 py-3 border-b flex items-center justify-between" style={{ borderColor: 'var(--border)', background: 'var(--page-bg)' }}>
              <span className="font-bold text-sm flex items-center gap-2" style={{ color: 'var(--text)' }}>
                <Trophy size={15} style={{ color: 'var(--accent)' }} /> Ranking da Comunidade
              </span>
              <Link href="/comunidade" className="text-xs font-semibold hover:underline" style={{ color: 'var(--primary)' }}>
                Ver completo →
              </Link>
            </div>
            {ranking.length === 0 ? (
              <div className="p-6 text-center">
                <p className="text-sm" style={{ color: 'var(--text-muted)' }}>Nenhum ministério cadastrado ainda.</p>
                <Link href="/comunidade" className="text-xs font-semibold mt-2 inline-block hover:underline" style={{ color: 'var(--primary)' }}>
                  Cadastre o seu →
                </Link>
              </div>
            ) : ranking.map(m => (
              <Link key={m.id} href="/comunidade"
                className="flex items-center gap-3 px-5 py-3 border-b last:border-0 transition hover:bg-gray-50"
                style={{ borderColor: 'var(--border-light)' }}>
                <span className="text-lg w-7">{medalha(m.ranking)}</span>
                <div className="w-8 h-8 rounded-full flex items-center justify-center text-white text-xs font-bold shrink-0"
                  style={{ background: 'var(--primary)' }}>
                  {m.nome.charAt(0)}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-semibold text-sm truncate" style={{ color: 'var(--text)' }}>{m.nome}</p>
                  <p className="text-xs truncate" style={{ color: 'var(--text-muted)' }}>{m.paroquia}</p>
                </div>
                <span className="font-black text-xs shrink-0" style={{ color: 'var(--primary)' }}>{m.pontos} pts</span>
                <ChevronRight size={14} style={{ color: 'var(--text-muted)' }} />
              </Link>
            ))}
          </div>

          {/* Próximos eventos */}
          <div className="rounded-xl border overflow-hidden" style={{ background: 'var(--card-bg)', borderColor: 'var(--border)' }}>
            <div className="px-5 py-3 border-b flex items-center justify-between" style={{ borderColor: 'var(--border)', background: 'var(--page-bg)' }}>
              <span className="font-bold text-sm flex items-center gap-2" style={{ color: 'var(--text)' }}>
                <Calendar size={15} style={{ color: 'var(--primary)' }} /> Próximos Eventos
              </span>
              <Link href="/comunidade" className="text-xs font-semibold hover:underline" style={{ color: 'var(--primary)' }}>
                Ver todos →
              </Link>
            </div>
            {eventosProximos.length === 0 ? (
              <div className="p-6 text-center">
                <p className="text-sm" style={{ color: 'var(--text-muted)' }}>Nenhum evento próximo.</p>
                <Link href="/comunidade" className="text-xs font-semibold mt-2 inline-block hover:underline" style={{ color: 'var(--primary)' }}>
                  Cadastre um evento →
                </Link>
              </div>
            ) : eventosProximos.map(ev => (
              <div key={ev.id} className="flex items-center gap-3 px-5 py-3 border-b last:border-0"
                style={{ borderColor: 'var(--border-light)' }}>
                <div className="w-10 h-10 rounded-xl flex flex-col items-center justify-center shrink-0 text-center"
                  style={{ background: 'var(--primary-light)' }}>
                  <span className="text-[10px] font-black leading-none" style={{ color: 'var(--primary)' }}>
                    {fmtData(ev.data).split(' ')[0]}
                  </span>
                  <span className="text-[10px] uppercase font-bold leading-none" style={{ color: 'var(--primary)' }}>
                    {fmtData(ev.data).split(' ')[1]}
                  </span>
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-semibold text-sm truncate" style={{ color: 'var(--text)' }}>{ev.titulo}</p>
                  <p className="text-xs flex items-center gap-1 truncate" style={{ color: 'var(--text-muted)' }}>
                    <MapPin size={10} /> {ev.ministerio.nome}{ev.local ? ` · ${ev.local}` : ''}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Cantos recentes */}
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
      {liturgia && liturgiaAberta && (
        <LiturgiaModal dados={liturgia} onClose={() => setLiturgiaAberta(false)} />
      )}
    </AppLayout>
  );
}
