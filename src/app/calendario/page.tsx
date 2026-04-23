'use client';

import { useEffect, useState } from 'react';
import AppLayout from '@/components/AppLayout';
import { apiFetch } from '@/lib/api';

type DiaLiturgico = {
  data: string; diaSemana?: string; tempoLiturgico?: string; ciclo?: string;
  cor?: string; titulo?: string; descricao?: string; evangelho?: string;
  cantosRecomendados?: { id: string; titulo: string; compositor: string }[];
};

const COR_MAP: Record<string, { bg: string; text: string; dot: string; label: string }> = {
  verde:    { bg: '#DCFCE7', text: '#166534', dot: '#16A34A', label: 'Verde' },
  roxo:     { bg: '#F3E8FF', text: '#6B21A8', dot: '#7C3AED', label: 'Roxo' },
  vermelho: { bg: '#FEE2E2', text: '#991B1B', dot: '#DC2626', label: 'Vermelho' },
  branco:   { bg: '#F9FAFB', text: '#374151', dot: '#9CA3AF', label: 'Branco' },
  rosa:     { bg: '#FCE7F3', text: '#9D174D', dot: '#EC4899', label: 'Rosa' },
};

const MESES = ['Janeiro','Fevereiro','Março','Abril','Maio','Junho','Julho','Agosto','Setembro','Outubro','Novembro','Dezembro'];
const DIAS_SEMANA = ['D','S','T','Q','Q','S','S'];

export default function CalendarioPage() {
  const [hoje, setHoje] = useState<DiaLiturgico | null>(null);
  const [proximos, setProximos] = useState<DiaLiturgico[]>([]);
  const [diasMes, setDiasMes] = useState<DiaLiturgico[]>([]);
  const [selecionado, setSelecionado] = useState<DiaLiturgico | null>(null);
  const [carregando, setCarregando] = useState(true);
  const dataHojeStr = new Date().toISOString().split('T')[0];
  const [anoMes, setAnoMes] = useState(() => {
    const d = new Date();
    return { ano: d.getFullYear(), mes: d.getMonth() + 1 };
  });

  useEffect(() => {
    setCarregando(true);
    Promise.all([
      apiFetch(`/api/calendario/dia/${dataHojeStr}`).then(r => r.json()),
      apiFetch('/api/calendario/proximos/semana').then(r => r.json()),
      apiFetch(`/api/calendario?mes=${anoMes.mes}&ano=${anoMes.ano}`).then(r => r.json()),
    ]).then(([dHoje, dProx, dMes]) => {
      if (dHoje.success) setHoje(dHoje.dados);
      if (dProx.success) setProximos(dProx.dados || []);
      if (dMes.success) setDiasMes(dMes.dados || []);
    }).catch(() => {}).finally(() => setCarregando(false));
  }, [anoMes]);

  function cor(c?: string) { return COR_MAP[c || ''] || { bg: '#EEF3FB', text: '#1B4F9B', dot: '#1B4F9B', label: '' }; }

  // Montar grid do mês
  const primeiroDia = new Date(anoMes.ano, anoMes.mes - 1, 1).getDay();
  const diasNoMes = new Date(anoMes.ano, anoMes.mes, 0).getDate();
  const diasMap: Record<string, DiaLiturgico> = {};
  diasMes.forEach(d => { diasMap[d.data?.split('T')[0] || ''] = d; });

  function navMes(delta: number) {
    setAnoMes(a => {
      const d = new Date(a.ano, a.mes - 1 + delta);
      return { ano: d.getFullYear(), mes: d.getMonth() + 1 };
    });
  }

  return (
    <AppLayout>
      <div className="p-8">
        <h2 className="text-2xl font-bold mb-6" style={{ color: 'var(--text)' }}>📅 Calendário Litúrgico</h2>

        {carregando ? (
          <div className="text-center py-20" style={{ color: 'var(--text-muted)' }}>⏳ Carregando...</div>
        ) : (
          <div className="grid grid-cols-3 gap-6">

            {/* Coluna principal */}
            <div className="col-span-2 space-y-6">

              {/* Hoje */}
              {hoje ? (
                <div className="rounded-2xl overflow-hidden border" style={{ borderColor: 'var(--border)', background: 'var(--card-bg)' }}>
                  <div className="px-6 py-5" style={{ background: `linear-gradient(135deg, var(--primary), #0d3272)` }}>
                    <p className="text-blue-200 text-sm mb-1">
                      {new Date().toLocaleDateString('pt-BR', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}
                    </p>
                    <h3 className="text-xl font-bold text-white">{hoje.titulo || 'Dia Comum'}</h3>
                    <div className="flex items-center gap-3 mt-2">
                      {hoje.cor && (
                        <span className="flex items-center gap-1.5 text-sm text-blue-100">
                          <span className="w-2.5 h-2.5 rounded-full" style={{ background: cor(hoje.cor).dot }} />
                          {cor(hoje.cor).label}
                        </span>
                      )}
                      {hoje.tempoLiturgico && <span className="text-sm text-blue-200 capitalize">{hoje.tempoLiturgico}</span>}
                      {hoje.ciclo && <span className="text-sm text-blue-200">Ciclo {hoje.ciclo}</span>}
                    </div>
                  </div>
                  {(hoje.descricao || hoje.evangelho) && (
                    <div className="px-6 py-4 space-y-3">
                      {hoje.descricao && <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>{hoje.descricao}</p>}
                      {hoje.evangelho && (
                        <div className="rounded-lg p-3" style={{ background: 'var(--accent-light)', border: `1px solid ${cor('').bg}` }}>
                          <p className="text-xs font-semibold uppercase mb-1" style={{ color: 'var(--accent)' }}>Evangelho</p>
                          <p className="text-sm" style={{ color: 'var(--text)' }}>{hoje.evangelho}</p>
                        </div>
                      )}
                      {hoje.cantosRecomendados && hoje.cantosRecomendados.length > 0 && (
                        <div>
                          <p className="text-xs font-semibold uppercase mb-2" style={{ color: 'var(--text-muted)' }}>Cantos sugeridos</p>
                          {hoje.cantosRecomendados.map(c => (
                            <p key={c.id} className="text-sm py-1" style={{ color: 'var(--text-secondary)' }}>
                              🎵 <strong>{c.titulo}</strong> — {c.compositor}
                            </p>
                          ))}
                        </div>
                      )}
                    </div>
                  )}
                </div>
              ) : (
                <div className="rounded-2xl p-8 text-center border-2 border-dashed" style={{ borderColor: 'var(--border)' }}>
                  <p className="text-4xl mb-3">📅</p>
                  <p className="font-semibold" style={{ color: 'var(--text)' }}>Dados litúrgicos em breve</p>
                  <p className="text-sm mt-1" style={{ color: 'var(--text-muted)' }}>O calendário litúrgico completo será adicionado em breve.</p>
                </div>
              )}

              {/* Próximos dias */}
              {proximos.length > 0 && (
                <div>
                  <h4 className="font-semibold mb-3" style={{ color: 'var(--text)' }}>Próximos 7 dias</h4>
                  <div className="space-y-2">
                    {proximos.map((d, i) => {
                      const c = cor(d.cor);
                      const aberto = selecionado?.data === d.data;
                      return (
                        <button key={i} onClick={() => setSelecionado(aberto ? null : d)}
                          className="w-full text-left rounded-xl border transition hover:shadow-sm"
                          style={{ background: 'var(--card-bg)', borderColor: aberto ? 'var(--primary)' : 'var(--border)' }}>
                          <div className="flex items-center gap-3 p-4">
                            <div className="w-10 h-10 rounded-xl flex flex-col items-center justify-center shrink-0"
                              style={{ background: c.bg }}>
                              <span className="text-xs font-bold leading-none" style={{ color: c.text }}>
                                {new Date(d.data).getDate()}
                              </span>
                              <span className="text-xs leading-none mt-0.5" style={{ color: c.text }}>
                                {MESES[new Date(d.data).getMonth()].slice(0, 3)}
                              </span>
                            </div>
                            <div className="flex-1 min-w-0">
                              <p className="font-medium text-sm truncate" style={{ color: 'var(--text)' }}>
                                {d.titulo || 'Dia Comum'}
                              </p>
                              <p className="text-xs capitalize" style={{ color: 'var(--text-muted)' }}>
                                {new Date(d.data).toLocaleDateString('pt-BR', { weekday: 'long' })}
                                {d.tempoLiturgico ? ` · ${d.tempoLiturgico}` : ''}
                              </p>
                            </div>
                            <div className="flex items-center gap-2">
                              {d.cor && <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ background: c.dot }} />}
                              <span className="text-xs" style={{ color: 'var(--text-muted)' }}>{aberto ? '▲' : '▼'}</span>
                            </div>
                          </div>
                          {aberto && d.evangelho && (
                            <div className="px-4 pb-4 border-t pt-3" style={{ borderColor: 'var(--border-light)' }}>
                              <p className="text-xs font-semibold uppercase mb-1" style={{ color: 'var(--text-muted)' }}>Evangelho</p>
                              <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>{d.evangelho}</p>
                            </div>
                          )}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>

            {/* Mini calendário — inspirado em SC Cantos */}
            <div className="self-start sticky top-6">
              <div className="rounded-2xl border p-4" style={{ background: 'var(--card-bg)', borderColor: 'var(--border)' }}>
                <div className="flex items-center justify-between mb-4">
                  <button onClick={() => navMes(-1)} className="w-7 h-7 rounded-lg flex items-center justify-center transition hover:bg-gray-100 text-sm" style={{ color: 'var(--text-muted)' }}>←</button>
                  <p className="font-semibold text-sm" style={{ color: 'var(--text)' }}>{MESES[anoMes.mes - 1]} {anoMes.ano}</p>
                  <button onClick={() => navMes(1)} className="w-7 h-7 rounded-lg flex items-center justify-center transition hover:bg-gray-100 text-sm" style={{ color: 'var(--text-muted)' }}>→</button>
                </div>

                {/* Cabeçalho dias */}
                <div className="grid grid-cols-7 mb-1">
                  {DIAS_SEMANA.map((d, i) => (
                    <div key={i} className="text-center text-xs font-semibold py-1" style={{ color: 'var(--text-muted)' }}>{d}</div>
                  ))}
                </div>

                {/* Grid de dias */}
                <div className="grid grid-cols-7 gap-0.5">
                  {Array.from({ length: primeiroDia }).map((_, i) => <div key={`e${i}`} />)}
                  {Array.from({ length: diasNoMes }).map((_, i) => {
                    const dia = i + 1;
                    const dataStr = `${anoMes.ano}-${String(anoMes.mes).padStart(2, '0')}-${String(dia).padStart(2, '0')}`;
                    const diaLit = diasMap[dataStr];
                    const c = cor(diaLit?.cor);
                    const eHoje = dataStr === dataHojeStr;
                    return (
                      <button key={dia} onClick={() => diaLit && setSelecionado(diaLit)}
                        className="aspect-square flex items-center justify-center rounded-lg text-xs font-medium transition relative"
                        style={{
                          background: eHoje ? 'var(--primary)' : diaLit ? c.bg : 'transparent',
                          color: eHoje ? '#fff' : diaLit ? c.text : 'var(--text-muted)',
                          cursor: diaLit ? 'pointer' : 'default',
                        }}
                        title={diaLit?.titulo || ''}>
                        {dia}
                        {diaLit && !eHoje && (
                          <span className="absolute bottom-0.5 left-1/2 -translate-x-1/2 w-1 h-1 rounded-full" style={{ background: c.dot }} />
                        )}
                      </button>
                    );
                  })}
                </div>

                {/* Legenda */}
                <div className="mt-4 pt-3 border-t space-y-1.5" style={{ borderColor: 'var(--border-light)' }}>
                  {Object.entries(COR_MAP).map(([k, v]) => (
                    <div key={k} className="flex items-center gap-2">
                      <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ background: v.dot }} />
                      <span className="text-xs" style={{ color: 'var(--text-muted)' }}>{v.label}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </AppLayout>
  );
}
