'use client';

import { useEffect, useState, useCallback, useRef } from 'react';
import AppLayout from '@/components/AppLayout';
import { apiFetch } from '@/lib/api';
import Link from 'next/link';
import { ChevronLeft, ChevronRight, CalendarDays, BookOpen, Music, Plus, Loader2 } from 'lucide-react';

/* ── Tipos ─────────────────────────────────────────── */
type DiaLiturgico = {
  data: string;
  ciclo?: string;
  tempo?: string;
  domingo?: number;
  festa?: string;
  graue?: string;
  evangelho?: string;
};

type LeituraItem = { ref: string; texto: string } | null;
type SalmoItem   = { ref: string; refrao: string; texto: string } | null;

type LeiturasDia = {
  liturgia: string;
  cor:      string;
  leitura1: LeituraItem;
  salmo:    SalmoItem;
  leitura2: LeituraItem;
  evangelho:LeituraItem;
};

type TabId = 'leitura1' | 'salmo' | 'leitura2' | 'evangelho';

/* ── Constantes ─────────────────────────────────────── */
const MESES = ['Janeiro','Fevereiro','Março','Abril','Maio','Junho','Julho','Agosto','Setembro','Outubro','Novembro','Dezembro'];
const DIAS_SEMANA_ABREV = ['Dom','Seg','Ter','Qua','Qui','Sex','Sáb'];

const COR_CONFIG: Record<string, { bg: string; text: string; ring: string; badge: string; label: string }> = {
  verde:    { bg: 'rgba(22,163,74,0.08)',  text: '#166534', ring: '#16A34A', badge: '#DCFCE7', label: 'Verde' },
  roxo:     { bg: 'rgba(124,58,237,0.08)', text: '#6B21A8', ring: '#7C3AED', badge: '#F3E8FF', label: 'Roxo' },
  vermelho: { bg: 'rgba(220,38,38,0.08)',  text: '#991B1B', ring: '#DC2626', badge: '#FEE2E2', label: 'Vermelho' },
  branco:   { bg: 'rgba(156,163,175,0.06)',text: '#4B5563', ring: '#9CA3AF', badge: '#F9FAFB', label: 'Branco' },
  rosa:     { bg: 'rgba(236,72,153,0.08)', text: '#9D174D', ring: '#EC4899', badge: '#FCE7F3', label: 'Rosa' },
};

function corInfo(graue?: string) {
  return COR_CONFIG[(graue ?? '').toLowerCase()] ?? COR_CONFIG.branco;
}

function toISO(ano: number, mes: number, dia: number) {
  return `${ano}-${String(mes).padStart(2,'0')}-${String(dia).padStart(2,'0')}`;
}

function fmtLonga(iso: string) {
  return new Date(iso + 'T12:00:00').toLocaleDateString('pt-BR', {
    weekday:'long', day:'numeric', month:'long', year:'numeric',
  });
}

/* ══════════════════════════════════════════════════════
   COMPONENTE PRINCIPAL
══════════════════════════════════════════════════════ */
export default function CalendarioPage() {
  const hojeISO = new Date().toISOString().split('T')[0];

  const [anoMes, setAnoMes] = useState(() => {
    const d = new Date();
    return { ano: d.getFullYear(), mes: d.getMonth() + 1 };
  });
  const [diasMes, setDiasMes] = useState<DiaLiturgico[]>([]);
  const [carregandoMes, setCarregandoMes]   = useState(true);

  // Dia selecionado + suas leituras
  const [diaISO, setDiaISO]       = useState<string | null>(null);
  const [diaInfo, setDiaInfo]     = useState<DiaLiturgico | null>(null);
  const [leituras, setLeituras]   = useState<LeiturasDia | null>(null);
  const [carregandoLeit, setCarregandoLeit] = useState(false);
  const [tab, setTab]             = useState<TabId>('leitura1');

  const abortRef = useRef<AbortController | null>(null);

  /* Carrega calendário do mês */
  useEffect(() => {
    setCarregandoMes(true);
    apiFetch(`/api/calendario?mes=${anoMes.mes}&ano=${anoMes.ano}`)
      .then(r => r.json())
      .then(d => { if (d.success) setDiasMes(d.dados ?? []); })
      .catch(() => {})
      .finally(() => setCarregandoMes(false));
  }, [anoMes]);

  /* Map de dias do mês */
  const diasMap: Record<string, DiaLiturgico> = {};
  diasMes.forEach(d => { diasMap[d.data?.split('T')[0] ?? ''] = d; });

  /* Seleciona um dia e carrega leituras */
  const selecionarDia = useCallback(async (iso: string) => {
    if (iso === diaISO) { setDiaISO(null); setDiaInfo(null); setLeituras(null); return; }

    // Cancela fetch anterior se ainda em andamento
    abortRef.current?.abort();
    const ctrl = new AbortController();
    abortRef.current = ctrl;

    setDiaISO(iso);
    setDiaInfo(diasMap[iso] ?? null);
    setLeituras(null);
    setCarregandoLeit(true);
    setTab('leitura1');

    try {
      const res = await apiFetch(`/api/leituras/${iso}`);
      if (ctrl.signal.aborted) return;
      const json = await res.json();
      if (!ctrl.signal.aborted && json.success && json.dados) {
        setLeituras(json.dados);
        // Atualiza diaInfo com dados mais ricos da API de leituras
        setDiaInfo(prev => prev
          ? { ...prev, festa: json.dados.liturgia || prev.festa, graue: (json.dados.cor || '').toLowerCase() || prev.graue }
          : prev
        );
      }
    } catch (e: any) {
      if (e?.name !== 'AbortError') console.warn('leituras:', e);
    } finally {
      if (!ctrl.signal.aborted) setCarregandoLeit(false);
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [diaISO, diasMes]);

  /* Navegação de mês */
  function navMes(delta: number) {
    setDiaISO(null); setDiaInfo(null); setLeituras(null);
    setAnoMes(a => {
      const d = new Date(a.ano, a.mes - 1 + delta);
      return { ano: d.getFullYear(), mes: d.getMonth() + 1 };
    });
  }

  const primeiroDia  = new Date(anoMes.ano, anoMes.mes - 1, 1).getDay();
  const diasNoMes    = new Date(anoMes.ano, anoMes.mes, 0).getDate();

  const c = corInfo(diaInfo?.graue);
  const tabsDisponiveis: { id: TabId; label: string }[] = [
    { id: 'leitura1', label: '1ª Leitura' },
    { id: 'salmo',    label: 'Salmo' },
    ...(leituras?.leitura2 ? [{ id: 'leitura2' as TabId, label: '2ª Leitura' }] : []),
    { id: 'evangelho', label: 'Evangelho' },
  ];

  return (
    <AppLayout>
      <div className="min-h-screen" style={{ background: 'var(--page-bg)' }}>
        <div className="max-w-7xl mx-auto px-6 py-8">

          {/* ── Page header ───────────────────────────── */}
          <div className="flex items-center justify-between mb-8">
            <div>
              <h1 className="text-2xl font-black tracking-tight" style={{ color: 'var(--text)' }}>
                Calendário Litúrgico
              </h1>
              <p className="text-sm mt-0.5" style={{ color: 'var(--text-muted)' }}>
                Clique em qualquer dia para ver as leituras e planejar a setlist
              </p>
            </div>
            <button onClick={() => {
              const d = new Date();
              setAnoMes({ ano: d.getFullYear(), mes: d.getMonth() + 1 });
              selecionarDia(hojeISO);
            }}
              className="flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-bold transition hover:opacity-80"
              style={{ background: 'var(--primary)', color: '#fff' }}>
              <CalendarDays size={15} /> Hoje
            </button>
          </div>

          {/* ── Layout 2 colunas ──────────────────────── */}
          <div className="flex gap-6 items-start">

            {/* ══ Calendário ════════════════════════════ */}
            <div className="flex-1 min-w-0">
              <div className="rounded-2xl overflow-hidden border"
                style={{ background: 'var(--card-bg)', borderColor: 'var(--border)' }}>

                {/* Cabeçalho do mês */}
                <div className="flex items-center justify-between px-6 py-4 border-b"
                  style={{ borderColor: 'var(--border)' }}>
                  <button onClick={() => navMes(-1)}
                    className="w-8 h-8 rounded-lg flex items-center justify-center transition hover:opacity-70"
                    style={{ background: 'var(--page-bg)', color: 'var(--text)' }}>
                    <ChevronLeft size={16} />
                  </button>
                  <h2 className="text-lg font-black" style={{ color: 'var(--text)' }}>
                    {MESES[anoMes.mes - 1]} {anoMes.ano}
                  </h2>
                  <button onClick={() => navMes(1)}
                    className="w-8 h-8 rounded-lg flex items-center justify-center transition hover:opacity-70"
                    style={{ background: 'var(--page-bg)', color: 'var(--text)' }}>
                    <ChevronRight size={16} />
                  </button>
                </div>

                {/* Grid do calendário */}
                <div className="p-4">
                  {/* Cabeçalho dias da semana */}
                  <div className="grid grid-cols-7 mb-2">
                    {DIAS_SEMANA_ABREV.map(d => (
                      <div key={d} className="text-center text-xs font-bold py-2"
                        style={{ color: 'var(--text-muted)' }}>{d}</div>
                    ))}
                  </div>

                  {/* Células dos dias */}
                  {carregandoMes ? (
                    <div className="h-64 flex items-center justify-center">
                      <Loader2 size={24} className="animate-spin" style={{ color: 'var(--primary)' }} />
                    </div>
                  ) : (
                    <div className="grid grid-cols-7 gap-1">
                      {Array.from({ length: primeiroDia }).map((_, i) => <div key={`e${i}`} />)}
                      {Array.from({ length: diasNoMes }).map((_, i) => {
                        const dia      = i + 1;
                        const iso      = toISO(anoMes.ano, anoMes.mes, dia);
                        const diaLit   = diasMap[iso];
                        const cor      = corInfo(diaLit?.graue);
                        const eHoje    = iso === hojeISO;
                        const eSel     = iso === diaISO;
                        const temDados = !!diaLit;

                        return (
                          <button key={dia} onClick={() => selecionarDia(iso)}
                            title={diaLit?.festa || iso}
                            className="group relative flex flex-col items-center justify-start rounded-xl p-2 transition-all duration-150 hover:scale-105 cursor-pointer"
                            style={{
                              minHeight: '64px',
                              background: eSel
                                ? 'var(--primary)'
                                : eHoje
                                  ? 'var(--primary-light)'
                                  : temDados
                                    ? cor.bg
                                    : 'transparent',
                              outline: eHoje && !eSel ? `2px solid var(--primary)` : 'none',
                              outlineOffset: '-2px',
                            }}>

                            {/* Número do dia */}
                            <span className="text-sm font-black leading-none"
                              style={{ color: eSel ? '#fff' : eHoje ? 'var(--primary)' : temDados ? cor.text : 'var(--text-muted)' }}>
                              {dia}
                            </span>

                            {/* Título da celebração (truncado) */}
                            {temDados && diaLit.festa && (
                              <span className="text-[9px] leading-tight mt-1 text-center line-clamp-2 w-full font-medium"
                                style={{ color: eSel ? 'rgba(255,255,255,0.8)' : cor.text }}>
                                {diaLit.festa}
                              </span>
                            )}

                            {/* Dot de cor no canto inferior */}
                            {temDados && !eSel && (
                              <span className="absolute bottom-1 right-1 w-1.5 h-1.5 rounded-full"
                                style={{ background: cor.ring }} />
                            )}
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>

                {/* Legenda de cores */}
                <div className="px-4 pb-4 pt-0">
                  <div className="flex flex-wrap gap-x-4 gap-y-1 pt-3 border-t"
                    style={{ borderColor: 'var(--border-light)' }}>
                    {Object.values(COR_CONFIG).map(v => (
                      <div key={v.label} className="flex items-center gap-1.5">
                        <span className="w-2 h-2 rounded-full shrink-0" style={{ background: v.ring }} />
                        <span className="text-[10px] font-medium" style={{ color: 'var(--text-muted)' }}>{v.label}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            {/* ══ Painel lateral ════════════════════════ */}
            <div className="w-96 shrink-0 sticky top-6 space-y-4">

              {/* Placeholder quando nada selecionado */}
              {!diaISO && (
                <div className="rounded-2xl border border-dashed p-10 text-center"
                  style={{ borderColor: 'var(--border)' }}>
                  <CalendarDays size={36} className="mx-auto mb-3 opacity-20" style={{ color: 'var(--primary)' }} />
                  <p className="font-bold text-sm" style={{ color: 'var(--text-muted)' }}>Selecione um dia</p>
                  <p className="text-xs mt-1" style={{ color: 'var(--text-muted)' }}>
                    Clique em qualquer data para ver as leituras do dia
                  </p>
                </div>
              )}

              {/* Painel de detalhe */}
              {diaISO && (
                <div className="rounded-2xl border overflow-hidden"
                  style={{ background: 'var(--card-bg)', borderColor: 'var(--border)' }}>

                  {/* Header colorido */}
                  <div className="px-5 py-4" style={{ background: c.bg }}>
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <div className="flex items-center gap-2 mb-1">
                          <span className="w-3 h-3 rounded-full shrink-0" style={{ background: c.ring }} />
                          <span className="text-xs font-black uppercase tracking-wider" style={{ color: c.text }}>
                            {c.label}
                          </span>
                          {diaISO === hojeISO && (
                            <span className="text-[10px] font-black px-2 py-0.5 rounded-full"
                              style={{ background: 'var(--primary)', color: '#fff' }}>HOJE</span>
                          )}
                        </div>
                        <p className="text-sm font-bold capitalize" style={{ color: c.text }}>
                          {fmtLonga(diaISO)}
                        </p>
                      </div>
                    </div>

                    {/* Nome da celebração */}
                    {(diaInfo?.festa || leituras?.liturgia) && (
                      <p className="text-base font-black mt-2 leading-snug" style={{ color: c.text }}>
                        {leituras?.liturgia || diaInfo?.festa}
                      </p>
                    )}
                    {diaInfo?.tempo && (
                      <p className="text-xs mt-0.5 opacity-70" style={{ color: c.text }}>
                        {diaInfo.tempo}{diaInfo.ciclo ? ` · Ciclo ${diaInfo.ciclo}` : ''}
                      </p>
                    )}
                  </div>

                  {/* ── Leituras ──────────────────────── */}
                  {carregandoLeit ? (
                    <div className="py-12 flex flex-col items-center gap-3">
                      <Loader2 size={22} className="animate-spin" style={{ color: 'var(--primary)' }} />
                      <p className="text-xs" style={{ color: 'var(--text-muted)' }}>Buscando leituras...</p>
                    </div>
                  ) : leituras ? (
                    <>
                      {/* Tabs */}
                      <div className="flex gap-1 px-4 pt-4 pb-0">
                        {tabsDisponiveis.map(t => (
                          <button key={t.id} onClick={() => setTab(t.id)}
                            className="px-3 py-1.5 rounded-lg text-xs font-bold transition"
                            style={{
                              background: tab === t.id ? 'var(--primary)' : 'var(--page-bg)',
                              color: tab === t.id ? '#fff' : 'var(--text-muted)',
                            }}>
                            {t.label}
                          </button>
                        ))}
                      </div>

                      {/* Conteúdo da tab */}
                      <div className="px-5 py-4 max-h-80 overflow-y-auto">
                        {tab === 'leitura1' && leituras.leitura1 && (
                          <LeituraConteudo ref={leituras.leitura1.ref} texto={leituras.leitura1.texto} />
                        )}
                        {tab === 'salmo' && leituras.salmo && (
                          <SalmoConteudo item={leituras.salmo} />
                        )}
                        {tab === 'leitura2' && leituras.leitura2 && (
                          <LeituraConteudo ref={leituras.leitura2.ref} texto={leituras.leitura2.texto} />
                        )}
                        {tab === 'evangelho' && leituras.evangelho && (
                          <LeituraConteudo ref={leituras.evangelho.ref} texto={leituras.evangelho.texto} destaque />
                        )}
                      </div>
                    </>
                  ) : (
                    <div className="px-5 py-6 text-center">
                      <p className="text-xs italic" style={{ color: 'var(--text-muted)' }}>
                        Leituras não disponíveis para esta data.
                      </p>
                    </div>
                  )}

                  {/* ── CTAs ──────────────────────────── */}
                  <div className="px-5 pb-5 pt-3 space-y-2 border-t" style={{ borderColor: 'var(--border-light)' }}>
                    <Link href="/setlists"
                      className="flex items-center justify-center gap-2 w-full py-2.5 rounded-xl text-sm font-black text-white transition hover:opacity-90"
                      style={{ background: 'var(--primary)' }}>
                      <Plus size={14} /> Criar Setlist para este Dia
                    </Link>
                    {leituras?.evangelho && (
                      <Link href="/biblioteca"
                        className="flex items-center justify-center gap-2 w-full py-2.5 rounded-xl text-sm font-bold transition hover:opacity-80"
                        style={{ background: 'var(--primary-light)', color: 'var(--primary)' }}>
                        <Music size={14} /> Buscar Músicas para o Evangelho
                      </Link>
                    )}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </AppLayout>
  );
}

/* ── Sub-componentes ──────────────────────────────── */
function LeituraConteudo({ ref: referencia, texto, destaque = false }: {
  ref: string; texto: string; destaque?: boolean;
}) {
  return (
    <div className="space-y-3">
      {referencia && (
        <p className="text-xs font-black uppercase tracking-widest"
          style={{ color: destaque ? '#DC2626' : 'var(--primary)' }}>
          {referencia}
        </p>
      )}
      <p className="text-sm leading-relaxed whitespace-pre-wrap" style={{ color: 'var(--text)' }}>
        {texto}
      </p>
    </div>
  );
}

function SalmoConteudo({ item }: { item: NonNullable<SalmoItem> }) {
  return (
    <div className="space-y-3">
      {item.ref && (
        <p className="text-xs font-black uppercase tracking-widest" style={{ color: 'var(--primary)' }}>
          {item.ref}
        </p>
      )}
      {item.refrao && (
        <div className="px-4 py-3 rounded-xl border-l-4"
          style={{ background: 'var(--primary-light)', borderColor: 'var(--primary)' }}>
          <p className="text-sm font-bold italic" style={{ color: 'var(--primary)' }}>
            Refrão: {item.refrao}
          </p>
        </div>
      )}
      <p className="text-sm leading-relaxed whitespace-pre-wrap" style={{ color: 'var(--text)' }}>
        {item.texto}
      </p>
    </div>
  );
}
