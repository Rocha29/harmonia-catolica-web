'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import AppLayout from '@/components/AppLayout';
import { apiFetch } from '@/lib/api';
import { Sun, Moon, Minimize2, ChevronLeft, ChevronRight, Zap, BookOpen } from 'lucide-react';
import LiturgiaModal, { type LiturgiaData } from '@/components/LiturgiaModal';

type Canto = { id: string; titulo: string; compositor: string; estilo: string; tom: string; duracao: number; momentoMissa: string; letra?: string };
type SetlistCanto = { cantoId: string; ordem: number; tom: string; notas?: string; canto: Canto };
type Setlist = { id: string; titulo: string; data: string; estilo: string; duracao: number; linkPublico: string; cantos: SetlistCanto[] };

const MOMENTOS = [
  { key: 'entrada',    icon: '🚶', label: 'Entrada' },
  { key: 'gloria',     icon: '✨', label: 'Glória' },
  { key: 'salmo',      icon: '📖', label: 'Salmo Responsorial' },
  { key: 'aleluia',    icon: '🙌', label: 'Aleluia' },
  { key: 'ofertorio',  icon: '🕊️', label: 'Ofertório' },
  { key: 'sanctus',    icon: '🔔', label: 'Santo (Sanctus)' },
  { key: 'comunhao',   icon: '🍞', label: 'Comunhão' },
  { key: 'acao_gracas',icon: '🙏', label: 'Ação de Graças' },
  { key: 'saida',      icon: '🎉', label: 'Saída' },
];

export default function SetlistBuilderPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const [setlist, setSetlist] = useState<Setlist | null>(null);
  const [carregando, setCarregando] = useState(true);
  const [momentoAberto, setMomentoAberto] = useState('');
  const [busca, setBusca] = useState('');
  const [resultados, setResultados] = useState<Canto[]>([]);
  const [buscando, setBuscando] = useState(false);
  const [copiado, setCopiado] = useState(false);
  const [performanceMode, setPerformanceMode] = useState(false);
  const [isDark, setIsDark] = useState(true);
  const [livreIdx, setLivreIdx] = useState(0);
  const [litContexto, setLitContexto] = useState<{ festa?: string; graue?: string; tempo?: string; ciclo?: string; evangelho?: string } | null>(null);
  const [liturgiaHoje, setLiturgiaHoje] = useState<LiturgiaData | null>(null);
  const [liturgiaAberta, setLiturgiaAberta] = useState(false);
  const [expandirEvangelho, setExpandirEvangelho] = useState(false);

  async function carregar() {
    const res = await apiFetch(`/api/setlists/${id}`);
    const data = await res.json();
    if (data.success) setSetlist(data.dados);
    setCarregando(false);
  }

  useEffect(() => { carregar(); }, [id]);

  // Buscar contexto litúrgico para a data da setlist
  useEffect(() => {
    if (!setlist) return;
    const dataStr = setlist.data?.split('T')[0];
    if (!dataStr) return;
    apiFetch(`/api/calendario/dia/${dataStr}`)
      .then(r => r.json())
      .then(d => { if (d.success) setLitContexto(d.dados); })
      .catch(() => {});
    const hojeStr = new Date().toISOString().split('T')[0];
    if (dataStr === hojeStr) {
      fetch('https://liturgia.up.railway.app/')
        .then(r => r.json())
        .then(d => { if (d?.evangelho?.texto) setLiturgiaHoje(d); })
        .catch(() => {});
    }
  }, [setlist?.id]);

  useEffect(() => {
    if (!momentoAberto) { setResultados([]); return; }
    const t = setTimeout(async () => {
      setBuscando(true);
      const p = new URLSearchParams({ limit: '8', momentoMissa: momentoAberto });
      if (busca) p.set('busca', busca);
      const res = await apiFetch(`/api/cantos?${p}`);
      const data = await res.json();
      if (data.success) setResultados(data.dados);
      setBuscando(false);
    }, 350);
    return () => clearTimeout(t);
  }, [busca, momentoAberto]);

  async function adicionar(cantoId: string, tom: string) {
    await apiFetch(`/api/setlists/${id}/cantos`, { method: 'POST', body: JSON.stringify({ cantoId, tom }) });
    carregar();
    setBusca('');
  }

  async function remover(cantoId: string) {
    await apiFetch(`/api/setlists/${id}/cantos/${cantoId}`, { method: 'DELETE' });
    carregar();
  }

  function copiarLink() {
    navigator.clipboard.writeText(`${location.origin}/setlists/publica/${setlist?.linkPublico}`);
    setCopiado(true);
    setTimeout(() => setCopiado(false), 2000);
  }

  const fmtMin = (s: number) => `${Math.floor(s / 60)} min`;
  const momentosPreenchidos = setlist ? new Set(setlist.cantos.map(sc => sc.canto.momentoMissa)).size : 0;
  const jaAdicionado = (cantoId: string) => setlist?.cantos.some(sc => sc.cantoId === cantoId);

  if (carregando) return <AppLayout><div className="p-8 text-center" style={{ color: 'var(--text-muted)' }}>⏳ Carregando...</div></AppLayout>;
  if (!setlist) return <AppLayout><div className="p-8 text-center" style={{ color: 'var(--text-muted)' }}>Setlist não encontrada. <button onClick={() => router.push('/setlists')} style={{ color: 'var(--primary)' }}>← Voltar</button></div></AppLayout>;

  return (
    <AppLayout>
      {/* Header */}
      <div className="border-b px-8 py-4 sticky top-0 z-10"
        style={{ background: 'var(--card-bg)', borderColor: 'var(--border)' }}>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <button onClick={() => router.push('/setlists')}
              className="text-sm transition hover:opacity-70" style={{ color: 'var(--text-muted)' }}>
              ← Setlists
            </button>
            <div className="w-px h-4" style={{ background: 'var(--border)' }} />
            <div>
              <h2 className="font-bold" style={{ color: 'var(--text)' }}>{setlist.titulo}</h2>
              <div className="flex items-center gap-2 mt-0.5">
                <span className="text-xs" style={{ color: 'var(--text-muted)' }}>
                  {new Date(setlist.data).toLocaleDateString('pt-BR', { weekday: 'long', day: 'numeric', month: 'long' })}
                </span>
                <span className="text-xs px-2 py-0.5 rounded-full"
                  style={{ background: setlist.estilo === 'solene' ? 'var(--solene-bg)' : 'var(--carismatico-bg)', color: setlist.estilo === 'solene' ? 'var(--solene)' : 'var(--carismatico)' }}>
                  {setlist.estilo === 'solene' ? '🕊️ Solene' : '🔥 Carismático'}
                </span>
              </div>
            </div>
          </div>
          <div className="flex gap-2">
            <button onClick={copiarLink}
              className="px-4 py-2 rounded-lg text-sm font-medium transition"
              style={{ border: '1.5px solid var(--border)', color: 'var(--text-secondary)', background: copiado ? 'var(--primary-light)' : 'transparent' }}>
              {copiado ? '✅ Copiado!' : '🔗 Compartilhar'}
            </button>
            <button onClick={() => window.open(`https://wa.me/?text=${encodeURIComponent(`Setlist: ${location.origin}/setlists/publica/${setlist.linkPublico}`)}`)}
              className="px-4 py-2 rounded-lg text-sm font-medium text-white transition hover:opacity-90"
              style={{ background: '#25D366' }}>
              📱 WhatsApp
            </button>
            <button onClick={() => { setPerformanceMode(true); setLivreIdx(0); }}
              className="flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-bold text-white transition hover:opacity-90"
              style={{ background: 'var(--primary)' }}>
              <Zap size={15} fill="currentColor" /> MODO LIVE
            </button>
          </div>
        </div>
      </div>

      <div className="flex h-[calc(100vh-73px)]">
        {/* Momentos */}
        <div className="flex-1 overflow-y-auto p-6">
          <div className="max-w-2xl space-y-2">
            {MOMENTOS.map((m, idx) => {
              const cantosDoMomento = setlist.cantos.filter(sc => sc.canto.momentoMissa === m.key);
              const aberto = momentoAberto === m.key;
              const preenchido = cantosDoMomento.length > 0;

              return (
                <div key={m.key} className="rounded-xl overflow-hidden transition-shadow"
                  style={{ border: `1.5px solid ${aberto ? 'var(--primary)' : preenchido ? 'var(--border)' : 'var(--border)'}`, background: 'var(--card-bg)' }}>

                  {/* Cabeçalho do momento */}
                  <button className="w-full flex items-center gap-3 px-4 py-3.5 transition hover:bg-gray-50"
                    onClick={() => { setMomentoAberto(aberto ? '' : m.key); setBusca(''); }}>
                    <span className="text-xs font-bold w-5 text-center" style={{ color: 'var(--text-muted)' }}>
                      {String(idx + 1).padStart(2, '0')}
                    </span>
                    <span className="text-base">{m.icon}</span>
                    <span className="flex-1 text-left font-medium text-sm" style={{ color: 'var(--text)' }}>{m.label}</span>
                    {preenchido && (
                      <span className="text-xs px-2 py-0.5 rounded-full font-medium"
                        style={{ background: 'var(--primary-light)', color: 'var(--primary)' }}>
                        {cantosDoMomento.length} canto{cantosDoMomento.length > 1 ? 's' : ''}
                      </span>
                    )}
                    <span className="text-xs ml-1" style={{ color: 'var(--text-muted)' }}>{aberto ? '▲' : '▼'}</span>
                  </button>

                  {/* Cantos adicionados */}
                  {cantosDoMomento.map(sc => (
                    <div key={sc.cantoId} className="flex items-center gap-3 px-4 py-2.5 border-t"
                      style={{ borderColor: 'var(--border-light)', background: 'var(--primary-light)' }}>
                      <span className="text-sm">🎵</span>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium truncate" style={{ color: 'var(--text)' }}>{sc.canto.titulo}</p>
                        <p className="text-xs truncate" style={{ color: 'var(--text-muted)' }}>
                          {sc.canto.compositor} {sc.tom ? `· Tom ${sc.tom}` : ''}
                        </p>
                      </div>
                      <button onClick={() => remover(sc.cantoId)}
                        className="text-xs px-2 py-1 rounded-lg transition hover:bg-red-100"
                        style={{ color: 'var(--text-muted)' }}>
                        ✕
                      </button>
                    </div>
                  ))}

                  {/* Busca inline */}
                  {aberto && (
                    <div className="border-t px-4 py-3" style={{ borderColor: 'var(--border)', background: 'var(--page-bg)' }}>
                      <input autoFocus value={busca} onChange={e => setBusca(e.target.value)}
                        placeholder={`Buscar canto para ${m.label}...`}
                        className="w-full px-3 py-2 rounded-lg text-sm focus:outline-none focus:ring-2"
                        style={{ background: 'var(--card-bg)', border: '1.5px solid var(--border)', color: 'var(--text)' }} />
                      {buscando && <p className="text-xs mt-2" style={{ color: 'var(--text-muted)' }}>Buscando...</p>}
                      {resultados.length > 0 && (
                        <div className="mt-2 rounded-lg overflow-hidden border" style={{ borderColor: 'var(--border)' }}>
                          {resultados.map(c => (
                            <button key={c.id} onClick={() => adicionar(c.id, c.tom)}
                              disabled={!!jaAdicionado(c.id)}
                              className="w-full text-left px-3 py-2.5 flex items-center justify-between transition border-b last:border-0 disabled:opacity-40"
                              style={{ borderColor: 'var(--border-light)', background: 'var(--card-bg)' }}
                              onMouseEnter={e => !jaAdicionado(c.id) && (e.currentTarget.style.background = 'var(--primary-light)')}
                              onMouseLeave={e => (e.currentTarget.style.background = 'var(--card-bg)')}>
                              <div>
                                <span className="text-sm font-medium" style={{ color: 'var(--text)' }}>{c.titulo}</span>
                                <span className="text-xs ml-2" style={{ color: 'var(--text-muted)' }}>{c.compositor}</span>
                              </div>
                              {jaAdicionado(c.id)
                                ? <span className="text-xs" style={{ color: 'var(--text-muted)' }}>já adicionado</span>
                                : <span className="text-xs font-medium" style={{ color: 'var(--primary)' }}>+ Adicionar</span>}
                            </button>
                          ))}
                        </div>
                      )}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* Resumo lateral */}
        <div className="w-64 border-l p-5 overflow-y-auto"
          style={{ background: 'var(--card-bg)', borderColor: 'var(--border)' }}>
          <p className="text-xs font-semibold uppercase tracking-widest mb-4" style={{ color: 'var(--text-muted)' }}>
            Resumo
          </p>
          <div className="space-y-3 mb-6">
            {[
              { label: 'Cantos', value: setlist.cantos.length },
              { label: 'Duração', value: setlist.duracao > 0 ? fmtMin(setlist.duracao) : '—' },
              { label: 'Momentos', value: `${momentosPreenchidos} / ${MOMENTOS.length}` },
            ].map(s => (
              <div key={s.label} className="flex justify-between items-center py-2 border-b"
                style={{ borderColor: 'var(--border-light)' }}>
                <span className="text-sm" style={{ color: 'var(--text-muted)' }}>{s.label}</span>
                <span className="text-sm font-semibold" style={{ color: 'var(--text)' }}>{s.value}</span>
              </div>
            ))}
          </div>

          {/* Barra de progresso dos momentos */}
          <div className="mb-6">
            <div className="flex justify-between text-xs mb-2" style={{ color: 'var(--text-muted)' }}>
              <span>Progresso</span>
              <span>{Math.round((momentosPreenchidos / MOMENTOS.length) * 100)}%</span>
            </div>
            <div className="h-2 rounded-full overflow-hidden" style={{ background: 'var(--border)' }}>
              <div className="h-full rounded-full transition-all"
                style={{ width: `${(momentosPreenchidos / MOMENTOS.length) * 100}%`, background: 'var(--primary)' }} />
            </div>
          </div>

          {/* Cantos */}
          {setlist.cantos.length > 0 && (
            <div>
              <p className="text-xs font-semibold uppercase tracking-widest mb-3" style={{ color: 'var(--text-muted)' }}>
                Cantos
              </p>
              <div className="space-y-2">
                {setlist.cantos.map(sc => (
                  <div key={sc.cantoId} className="text-xs py-1.5 border-b last:border-0"
                    style={{ borderColor: 'var(--border-light)', color: 'var(--text-secondary)' }}>
                    {sc.canto.titulo}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Liturgia da Missa */}
          {litContexto && (() => {
            const COR_DOT: Record<string, string> = {
              branco: '#D1D5DB', verde: '#16A34A', roxo: '#7C3AED', vermelho: '#DC2626', rosa: '#EC4899',
            };
            const dot = COR_DOT[(litContexto.graue ?? '').toLowerCase()] ?? 'var(--primary)';
            const evPartes = (litContexto.evangelho ?? '').split('\n\n');
            const evRef = evPartes.length >= 2 ? evPartes[0].trim() : '';
            const evCorpo = evPartes.length >= 2 ? evPartes.slice(1).join('\n\n').trim() : litContexto.evangelho ?? '';
            const hojeStr = new Date().toISOString().split('T')[0];
            const isHoje = (setlist.data?.split('T')[0] ?? '') === hojeStr;

            return (
              <div className="mt-6 pt-5 border-t" style={{ borderColor: 'var(--border)' }}>
                <p className="text-xs font-semibold uppercase tracking-widest mb-3" style={{ color: 'var(--text-muted)' }}>
                  Liturgia da Missa
                </p>

                <div className="flex items-center gap-2 mb-1">
                  <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ background: dot }} />
                  <span className="text-xs font-semibold" style={{ color: 'var(--text)' }}>
                    {litContexto.tempo ?? 'Tempo Comum'}
                  </span>
                </div>

                {litContexto.festa && (
                  <p className="text-xs mb-1" style={{ color: 'var(--text-secondary)' }}>{litContexto.festa}</p>
                )}
                {litContexto.ciclo && (
                  <p className="text-[10px] mb-3" style={{ color: 'var(--text-muted)' }}>Ciclo {litContexto.ciclo}</p>
                )}

                {evCorpo ? (
                  <div className="rounded-lg p-3" style={{ background: 'var(--page-bg)', border: '1px solid var(--border-light)' }}>
                    <p className="text-[10px] font-black uppercase tracking-widest mb-1.5" style={{ color: 'var(--primary)' }}>
                      <BookOpen size={9} className="inline mr-1" />
                      Evangelho{evRef ? ` · ${evRef}` : ''}
                    </p>
                    <p className="text-xs leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
                      {expandirEvangelho || evCorpo.length <= 200 ? evCorpo : evCorpo.slice(0, 200) + '…'}
                    </p>
                    {evCorpo.length > 200 && (
                      <button onClick={() => setExpandirEvangelho(v => !v)}
                        className="text-[10px] font-bold mt-1 hover:underline"
                        style={{ color: 'var(--primary)' }}>
                        {expandirEvangelho ? 'Ver menos ▲' : 'Ver completo ▼'}
                      </button>
                    )}
                  </div>
                ) : (
                  <p className="text-xs italic" style={{ color: 'var(--text-muted)' }}>
                    Evangelho não disponível para esta data.
                  </p>
                )}

                {isHoje && liturgiaHoje && (
                  <button onClick={() => setLiturgiaAberta(true)}
                    className="mt-3 w-full flex items-center justify-center gap-1.5 py-2 rounded-lg text-xs font-bold transition hover:opacity-80"
                    style={{ background: 'var(--primary-light)', color: 'var(--primary)' }}>
                    <BookOpen size={12} /> Leituras Completas
                  </button>
                )}
              </div>
            );
          })()}
        </div>
      </div>
      {liturgiaHoje && liturgiaAberta && (
        <LiturgiaModal dados={liturgiaHoje} onClose={() => setLiturgiaAberta(false)} />
      )}

      {/* ── Performance Mode overlay ── */}
      {performanceMode && (() => {
        const cantosOrdenados = MOMENTOS.flatMap(m =>
          setlist.cantos.filter(sc => sc.canto.momentoMissa === m.key)
        );
        const total = cantosOrdenados.length;
        const safeIdx = total > 0 ? livreIdx % total : 0;
        const atual = cantosOrdenados[safeIdx];
        const bg = isDark ? '#0F172A' : '#F8FAFC';
        const fg = isDark ? '#F1F5F9' : '#0F172A';
        const muted = isDark ? '#94A3B8' : '#64748B';
        const border = isDark ? '#1E293B' : '#E2E8F0';

        return (
          <div className="fixed inset-0 z-[60] flex flex-col" style={{ background: bg }}>
            {/* Top bar */}
            <div className="flex items-center justify-between px-6 py-4 border-b shrink-0" style={{ borderColor: border }}>
              <div className="flex items-center gap-3">
                <Zap size={18} style={{ color: 'var(--primary)' }} fill="currentColor" />
                <span className="font-black text-sm uppercase tracking-widest" style={{ color: 'var(--primary)' }}>
                  MODO LIVE
                </span>
                <span className="text-xs px-2 py-0.5 rounded-full font-bold" style={{ background: border, color: muted }}>
                  {setlist.titulo}
                </span>
              </div>
              <div className="flex items-center gap-2">
                <button onClick={() => setIsDark(v => !v)}
                  className="p-2 rounded-full transition hover:opacity-70"
                  style={{ background: border, color: muted }}>
                  {isDark ? <Sun size={16} /> : <Moon size={16} />}
                </button>
                <button onClick={() => setPerformanceMode(false)}
                  className="p-2 rounded-full transition hover:opacity-70"
                  style={{ background: border, color: muted }}>
                  <Minimize2 size={16} />
                </button>
              </div>
            </div>

            {total === 0 ? (
              <div className="flex-1 flex items-center justify-center">
                <p className="text-lg font-bold" style={{ color: muted }}>Nenhum canto na setlist ainda.</p>
              </div>
            ) : (
              <>
                {/* Card central */}
                <div className="flex-1 flex flex-col items-center justify-center px-8 py-10 text-center overflow-hidden">
                  <p className="text-xs font-black uppercase tracking-widest mb-4" style={{ color: 'var(--primary)' }}>
                    {MOMENTOS.find(m => m.key === atual.canto.momentoMissa)?.icon}{' '}
                    {MOMENTOS.find(m => m.key === atual.canto.momentoMissa)?.label}
                  </p>

                  <h2 className="text-5xl font-black leading-tight mb-3" style={{ color: fg }}>
                    {atual.canto.titulo}
                  </h2>
                  <p className="text-xl font-medium mb-2" style={{ color: muted }}>
                    {atual.canto.compositor}
                  </p>
                  <span className="px-4 py-1.5 rounded-full text-sm font-black uppercase"
                    style={{ background: 'var(--primary-light)', color: 'var(--primary)' }}>
                    Tom: {atual.tom || atual.canto.tom}
                  </span>

                  {atual.canto.letra && (
                    <div className="mt-8 max-w-xl w-full max-h-48 overflow-y-auto text-left rounded-2xl px-6 py-4"
                      style={{ background: border, color: fg }}>
                      <pre className="text-sm leading-relaxed whitespace-pre-wrap font-sans">{atual.canto.letra}</pre>
                    </div>
                  )}

                  {atual.notas && (
                    <p className="mt-4 text-sm italic" style={{ color: muted }}>📝 {atual.notas}</p>
                  )}
                </div>

                {/* Navigation */}
                <div className="shrink-0 flex flex-col items-center gap-4 pb-8">
                  {/* Dots */}
                  <div className="flex gap-1.5">
                    {cantosOrdenados.map((_, i) => (
                      <button key={i} onClick={() => setLivreIdx(i)}
                        className="rounded-full transition-all"
                        style={{
                          width: i === safeIdx ? 24 : 8,
                          height: 8,
                          background: i === safeIdx ? 'var(--primary)' : border,
                        }} />
                    ))}
                  </div>

                  {/* Prev / counter / Next */}
                  <div className="flex items-center gap-6">
                    <button onClick={() => setLivreIdx(v => (v - 1 + total) % total)}
                      className="w-14 h-14 rounded-full flex items-center justify-center transition hover:opacity-80"
                      style={{ background: border, color: fg }}>
                      <ChevronLeft size={24} />
                    </button>
                    <span className="text-sm font-bold w-16 text-center" style={{ color: muted }}>
                      {safeIdx + 1} / {total}
                    </span>
                    <button onClick={() => setLivreIdx(v => (v + 1) % total)}
                      className="w-14 h-14 rounded-full flex items-center justify-center transition hover:opacity-80 text-white"
                      style={{ background: 'var(--primary)' }}>
                      <ChevronRight size={24} />
                    </button>
                  </div>
                </div>
              </>
            )}
          </div>
        );
      })()}
    </AppLayout>
  );
}
