'use client';

import { useEffect, useState, useCallback } from 'react';
import AppLayout from '@/components/AppLayout';
import { apiFetch } from '@/lib/api';
import Link from 'next/link';
import { BookOpen, Plus, CalendarDays } from 'lucide-react';
import LiturgiaModal, { type LiturgiaData } from '@/components/LiturgiaModal';

type DiaLiturgico = {
  id?: string;
  data: string;
  ciclo?: string;
  tempo?: string;
  domingo?: number;
  festa?: string;
  graue?: string;       // cor em minúsculas: "branco", "verde", "roxo", "vermelho"
  evangelho?: string;
  leitura1?: string;
  salmo?: string;
};

const COR_MAP: Record<string, { bg: string; text: string; dot: string; label: string }> = {
  verde:    { bg: '#DCFCE7', text: '#166534', dot: '#16A34A', label: 'Verde' },
  roxo:     { bg: '#F3E8FF', text: '#6B21A8', dot: '#7C3AED', label: 'Roxo' },
  vermelho: { bg: '#FEE2E2', text: '#991B1B', dot: '#DC2626', label: 'Vermelho' },
  branco:   { bg: '#F9FAFB', text: '#374151', dot: '#9CA3AF', label: 'Branco' },
  rosa:     { bg: '#FCE7F3', text: '#9D174D', dot: '#EC4899', label: 'Rosa' },
};

const MESES = ['Janeiro','Fevereiro','Março','Abril','Maio','Junho','Julho','Agosto','Setembro','Outubro','Novembro','Dezembro'];
const MESES_CURTO = ['Jan','Fev','Mar','Abr','Mai','Jun','Jul','Ago','Set','Out','Nov','Dez'];
const DIAS_SEMANA = ['D','S','T','Q','Q','S','S'];

function corInfo(graue?: string) {
  return COR_MAP[(graue ?? '').toLowerCase()] ?? { bg: '#EEF3FB', text: '#1B4F9B', dot: '#1B4F9B', label: '' };
}

function parsearEvangelho(texto?: string): { ref: string; corpo: string } {
  if (!texto) return { ref: '', corpo: '' };
  const partes = texto.split('\n\n');
  if (partes.length >= 2) return { ref: partes[0].trim(), corpo: partes.slice(1).join('\n\n').trim() };
  return { ref: '', corpo: texto.trim() };
}

function fmtDataLonga(dataISO: string) {
  const d = new Date(dataISO + (dataISO.includes('T') ? '' : 'T12:00:00'));
  return d.toLocaleDateString('pt-BR', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
}

function toDataStr(ano: number, mes: number, dia: number) {
  return `${ano}-${String(mes).padStart(2, '0')}-${String(dia).padStart(2, '0')}`;
}

export default function CalendarioPage() {
  const dataHojeStr = new Date().toISOString().split('T')[0];

  const [proximos, setProximos] = useState<DiaLiturgico[]>([]);
  const [diasMes, setDiasMes] = useState<DiaLiturgico[]>([]);
  const [carregando, setCarregando] = useState(true);
  const [anoMes, setAnoMes] = useState(() => {
    const d = new Date();
    return { ano: d.getFullYear(), mes: d.getMonth() + 1 };
  });

  // Dia selecionado no painel de detalhe
  const [diaDetalhe, setDiaDetalhe] = useState<DiaLiturgico | null>(null);
  const [carregandoDetalhe, setCarregandoDetalhe] = useState(false);
  const [expandirEvangelho, setExpandirEvangelho] = useState(false);

  // Leituras completas do dia atual (liturgia.up.railway.app — apenas hoje)
  const [liturgiaHoje, setLiturgiaHoje] = useState<LiturgiaData | null>(null);
  const [liturgiaAberta, setLiturgiaAberta] = useState(false);

  useEffect(() => {
    setCarregando(true);
    Promise.all([
      apiFetch('/api/calendario/proximos/semana').then(r => r.json()),
      apiFetch(`/api/calendario?mes=${anoMes.mes}&ano=${anoMes.ano}`).then(r => r.json()),
    ]).then(([dProx, dMes]) => {
      if (dProx.success) setProximos(dProx.dados ?? []);
      if (dMes.success) setDiasMes(dMes.dados ?? []);
    }).catch(() => {}).finally(() => setCarregando(false));
  }, [anoMes]);

  // Buscar leituras completas de hoje (API externa — só funciona para o dia atual)
  useEffect(() => {
    fetch('https://liturgia.up.railway.app/')
      .then(r => r.json())
      .then(d => { if (d?.evangelho?.texto) setLiturgiaHoje(d); })
      .catch(() => {});
  }, []);

  // Selecionar um dia: usa cache do mês ou busca sob demanda
  const selecionarDia = useCallback(async (dataStr: string) => {
    setExpandirEvangelho(false);
    if (diaDetalhe?.data?.startsWith(dataStr)) {
      setDiaDetalhe(null); // toggle off
      return;
    }
    // Tenta usar o cache do mês carregado
    const diasMap: Record<string, DiaLiturgico> = {};
    diasMes.forEach(d => { diasMap[d.data?.split('T')[0] ?? ''] = d; });
    if (diasMap[dataStr]) {
      setDiaDetalhe(diasMap[dataStr]);
      return;
    }
    // Busca sob demanda (dia fora do cache do mês)
    setCarregandoDetalhe(true);
    setDiaDetalhe(null);
    try {
      const res = await apiFetch(`/api/calendario/dia/${dataStr}`);
      const json = await res.json();
      if (json.success) setDiaDetalhe(json.dados);
    } catch { /* ignore */ } finally {
      setCarregandoDetalhe(false);
    }
  }, [diaDetalhe, diasMes]);

  // Grid do mini-calendário
  const primeiroDia = new Date(anoMes.ano, anoMes.mes - 1, 1).getDay();
  const diasNoMes = new Date(anoMes.ano, anoMes.mes, 0).getDate();
  const diasMap: Record<string, DiaLiturgico> = {};
  diasMes.forEach(d => { diasMap[d.data?.split('T')[0] ?? ''] = d; });

  function navMes(delta: number) {
    setAnoMes(a => {
      const d = new Date(a.ano, a.mes - 1 + delta);
      return { ano: d.getFullYear(), mes: d.getMonth() + 1 };
    });
  }

  const detalheDataStr = diaDetalhe?.data?.split('T')[0] ?? '';
  const detalheEHoje = detalheDataStr === dataHojeStr;
  const { ref: evRef, corpo: evCorpo } = parsearEvangelho(diaDetalhe?.evangelho ?? undefined);

  return (
    <AppLayout>
      <div className="p-8">
        <h2 className="text-2xl font-bold mb-6" style={{ color: 'var(--text)' }}>📅 Calendário Litúrgico</h2>

        {carregando ? (
          <div className="flex flex-col items-center py-24 gap-4">
            <div className="w-10 h-10 border-4 border-t-transparent rounded-full animate-spin"
              style={{ borderColor: 'var(--primary)', borderTopColor: 'transparent' }} />
            <p style={{ color: 'var(--text-muted)' }}>Carregando calendário...</p>
          </div>
        ) : (
          <div className="grid grid-cols-3 gap-6">

            {/* ── Coluna principal ── */}
            <div className="col-span-2 space-y-6">

              {/* Próximos 7 dias */}
              <div>
                <h4 className="font-semibold mb-3 text-sm uppercase tracking-widest"
                  style={{ color: 'var(--text-muted)' }}>
                  Próximos 7 dias
                </h4>
                <div className="space-y-2">
                  {proximos.map((d, i) => {
                    const c = corInfo(d.graue);
                    const dataStr = d.data?.split('T')[0] ?? '';
                    const selecionado = detalheDataStr === dataStr;
                    const { ref: ref7, corpo: corpo7 } = parsearEvangelho(d.evangelho ?? undefined);
                    return (
                      <button key={i} onClick={() => selecionarDia(dataStr)}
                        className="w-full text-left rounded-xl border transition hover:shadow-sm"
                        style={{
                          background: 'var(--card-bg)',
                          borderColor: selecionado ? 'var(--primary)' : 'var(--border)',
                          borderWidth: selecionado ? 2 : 1,
                        }}>
                        <div className="flex items-center gap-3 p-4">
                          <div className="w-11 h-11 rounded-xl flex flex-col items-center justify-center shrink-0"
                            style={{ background: c.bg }}>
                            <span className="text-sm font-black leading-none" style={{ color: c.text }}>
                              {new Date(dataStr + 'T12:00:00').getDate()}
                            </span>
                            <span className="text-[10px] leading-none mt-0.5 uppercase font-bold" style={{ color: c.text }}>
                              {MESES_CURTO[new Date(dataStr + 'T12:00:00').getMonth()]}
                            </span>
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className="font-semibold text-sm truncate" style={{ color: 'var(--text)' }}>
                              {d.festa || 'Dia Comum'}
                            </p>
                            <p className="text-xs capitalize mt-0.5" style={{ color: 'var(--text-muted)' }}>
                              {new Date(dataStr + 'T12:00:00').toLocaleDateString('pt-BR', { weekday: 'long' })}
                              {d.tempo ? ` · ${d.tempo}` : ''}
                              {d.ciclo ? ` · Ciclo ${d.ciclo}` : ''}
                            </p>
                          </div>
                          <div className="flex items-center gap-2 shrink-0">
                            {c.dot && <span className="w-2.5 h-2.5 rounded-full" style={{ background: c.dot }} />}
                            <span className="text-xs" style={{ color: 'var(--text-muted)' }}>{selecionado ? '▲' : '▼'}</span>
                          </div>
                        </div>

                        {/* Evangelho inline quando expandido */}
                        {selecionado && d.evangelho && (
                          <div className="px-4 pb-4 border-t" style={{ borderColor: 'var(--border-light)' }}>
                            {ref7 && (
                              <p className="text-xs font-black uppercase tracking-widest mt-3 mb-1"
                                style={{ color: 'var(--primary)' }}>
                                Evangelho · {ref7}
                              </p>
                            )}
                            <p className="text-sm leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
                              {corpo7 || d.evangelho}
                            </p>
                          </div>
                        )}
                        {selecionado && !d.evangelho && (
                          <div className="px-4 pb-3 pt-2 border-t text-xs" style={{ borderColor: 'var(--border-light)', color: 'var(--text-muted)' }}>
                            Evangelho ainda não disponível para este dia.
                          </div>
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* ── Coluna direita ── */}
            <div className="space-y-4 self-start sticky top-6">

              {/* Mini-calendário */}
              <div className="rounded-2xl border p-4" style={{ background: 'var(--card-bg)', borderColor: 'var(--border)' }}>
                <div className="flex items-center justify-between mb-4">
                  <button onClick={() => navMes(-1)}
                    className="w-7 h-7 rounded-lg flex items-center justify-center transition hover:bg-gray-100 text-sm"
                    style={{ color: 'var(--text-muted)' }}>←
                  </button>
                  <p className="font-semibold text-sm" style={{ color: 'var(--text)' }}>
                    {MESES[anoMes.mes - 1]} {anoMes.ano}
                  </p>
                  <button onClick={() => navMes(1)}
                    className="w-7 h-7 rounded-lg flex items-center justify-center transition hover:bg-gray-100 text-sm"
                    style={{ color: 'var(--text-muted)' }}>→
                  </button>
                </div>

                {/* Dias da semana */}
                <div className="grid grid-cols-7 mb-1">
                  {DIAS_SEMANA.map((d, i) => (
                    <div key={i} className="text-center text-xs font-semibold py-1" style={{ color: 'var(--text-muted)' }}>{d}</div>
                  ))}
                </div>

                {/* Grid de dias — TODOS clicáveis */}
                <div className="grid grid-cols-7 gap-0.5">
                  {Array.from({ length: primeiroDia }).map((_, i) => <div key={`e${i}`} />)}
                  {Array.from({ length: diasNoMes }).map((_, i) => {
                    const dia = i + 1;
                    const dataStr = toDataStr(anoMes.ano, anoMes.mes, dia);
                    const diaLit = diasMap[dataStr];
                    const c = corInfo(diaLit?.graue);
                    const eHoje = dataStr === dataHojeStr;
                    const eSelecionado = detalheDataStr === dataStr;

                    return (
                      <button key={dia} onClick={() => selecionarDia(dataStr)}
                        className="aspect-square flex items-center justify-center rounded-lg text-xs font-medium transition relative"
                        style={{
                          background: eSelecionado
                            ? 'var(--primary)'
                            : eHoje
                              ? '#0d3272'
                              : diaLit
                                ? c.bg
                                : 'transparent',
                          color: eSelecionado || eHoje
                            ? '#fff'
                            : diaLit
                              ? c.text
                              : 'var(--text-muted)',
                          cursor: 'pointer',
                          outline: eHoje && !eSelecionado ? '2px solid var(--primary)' : 'none',
                        }}
                        title={diaLit?.festa || dataStr}>
                        {dia}
                        {diaLit && !eHoje && !eSelecionado && (
                          <span className="absolute bottom-0.5 left-1/2 -translate-x-1/2 w-1 h-1 rounded-full"
                            style={{ background: c.dot }} />
                        )}
                      </button>
                    );
                  })}
                </div>

                {/* Legenda */}
                <div className="mt-4 pt-3 border-t grid grid-cols-2 gap-1.5" style={{ borderColor: 'var(--border-light)' }}>
                  {Object.entries(COR_MAP).map(([, v]) => (
                    <div key={v.label} className="flex items-center gap-1.5">
                      <span className="w-2 h-2 rounded-full shrink-0" style={{ background: v.dot }} />
                      <span className="text-[10px]" style={{ color: 'var(--text-muted)' }}>{v.label}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* ── Painel de detalhe do dia selecionado ── */}
              {carregandoDetalhe && (
                <div className="rounded-2xl border p-6 flex items-center justify-center gap-3"
                  style={{ background: 'var(--card-bg)', borderColor: 'var(--border)' }}>
                  <div className="w-5 h-5 border-2 border-t-transparent rounded-full animate-spin"
                    style={{ borderColor: 'var(--primary)', borderTopColor: 'transparent' }} />
                  <span className="text-sm" style={{ color: 'var(--text-muted)' }}>Buscando leituras...</span>
                </div>
              )}

              {diaDetalhe && !carregandoDetalhe && (() => {
                const c = corInfo(diaDetalhe.graue);
                return (
                  <div className="rounded-2xl border overflow-hidden"
                    style={{ background: 'var(--card-bg)', borderColor: 'var(--primary)', borderWidth: 2 }}>

                    {/* Header do painel */}
                    <div className="px-4 py-3 flex items-start gap-2"
                      style={{ background: c.bg }}>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 mb-0.5">
                          <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ background: c.dot }} />
                          <span className="text-xs font-black uppercase tracking-wider" style={{ color: c.text }}>
                            {c.label} · {diaDetalhe.tempo || 'Tempo Comum'}
                          </span>
                        </div>
                        <p className="text-xs font-semibold capitalize truncate" style={{ color: c.text }}>
                          {fmtDataLonga(detalheDataStr)}
                        </p>
                      </div>
                      {detalheEHoje && (
                        <span className="text-[10px] font-black px-2 py-0.5 rounded-full shrink-0"
                          style={{ background: 'var(--primary)', color: '#fff' }}>HOJE</span>
                      )}
                    </div>

                    {/* Festa / título */}
                    {diaDetalhe.festa && (
                      <div className="px-4 py-2 border-b" style={{ borderColor: 'var(--border-light)' }}>
                        <p className="text-sm font-bold" style={{ color: 'var(--text)' }}>{diaDetalhe.festa}</p>
                        {diaDetalhe.ciclo && (
                          <p className="text-xs mt-0.5" style={{ color: 'var(--text-muted)' }}>
                            Ciclo {diaDetalhe.ciclo}{diaDetalhe.domingo ? ` · ${diaDetalhe.domingo}º domingo` : ''}
                          </p>
                        )}
                      </div>
                    )}

                    {/* Evangelho */}
                    <div className="px-4 py-3">
                      {diaDetalhe.evangelho ? (
                        <>
                          <p className="text-[10px] font-black uppercase tracking-widest mb-2"
                            style={{ color: 'var(--primary)' }}>
                            <BookOpen size={10} className="inline mr-1" />
                            Evangelho{evRef ? ` · ${evRef}` : ''}
                          </p>
                          <p className="text-xs leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
                            {expandirEvangelho || evCorpo.length <= 280
                              ? evCorpo || diaDetalhe.evangelho
                              : (evCorpo || diaDetalhe.evangelho).slice(0, 280) + '…'}
                          </p>
                          {evCorpo.length > 280 && (
                            <button onClick={() => setExpandirEvangelho(v => !v)}
                              className="text-[10px] font-bold mt-1.5 hover:underline"
                              style={{ color: 'var(--primary)' }}>
                              {expandirEvangelho ? 'Ver menos ▲' : 'Ver completo ▼'}
                            </button>
                          )}
                        </>
                      ) : (
                        <p className="text-xs italic" style={{ color: 'var(--text-muted)' }}>
                          Evangelho ainda não disponível para esta data.
                        </p>
                      )}
                    </div>

                    {/* CTAs */}
                    <div className="px-4 pb-4 space-y-2">
                      <Link href="/setlists"
                        className="flex items-center justify-center gap-2 w-full py-2.5 rounded-xl text-sm font-black text-white transition hover:opacity-90"
                        style={{ background: 'var(--primary)' }}>
                        <Plus size={14} /> Criar Setlist para este Dia
                      </Link>

                      {detalheEHoje && liturgiaHoje && (
                        <button onClick={() => setLiturgiaAberta(true)}
                          className="flex items-center justify-center gap-2 w-full py-2.5 rounded-xl text-sm font-bold transition hover:opacity-80"
                          style={{ background: 'var(--primary-light)', color: 'var(--primary)' }}>
                          <BookOpen size={14} /> Leituras Completas
                        </button>
                      )}

                      <p className="text-[10px] text-center" style={{ color: 'var(--text-muted)' }}>
                        {detalheEHoje
                          ? 'Leituras completas disponíveis para o dia atual'
                          : 'Leituras completas disponíveis apenas para o dia atual'}
                      </p>
                    </div>
                  </div>
                );
              })()}

              {/* Dica quando nada está selecionado */}
              {!diaDetalhe && !carregandoDetalhe && (
                <div className="rounded-2xl border border-dashed p-5 text-center"
                  style={{ borderColor: 'var(--border)' }}>
                  <CalendarDays size={28} className="mx-auto mb-2 opacity-30" style={{ color: 'var(--primary)' }} />
                  <p className="text-xs font-semibold" style={{ color: 'var(--text-muted)' }}>
                    Clique em qualquer dia para ver<br />as leituras e planejar a setlist
                  </p>
                </div>
              )}
            </div>
          </div>
        )}
      </div>

      {liturgiaHoje && liturgiaAberta && (
        <LiturgiaModal dados={liturgiaHoje} onClose={() => setLiturgiaAberta(false)} />
      )}
    </AppLayout>
  );
}
