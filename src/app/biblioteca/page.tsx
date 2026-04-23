'use client';

import { useEffect, useState } from 'react';
import AppLayout from '@/components/AppLayout';
import { apiFetch } from '@/lib/api';

type Canto = {
  id: string; titulo: string; compositor: string; estilo: string;
  dificuldade: string; momentoMissa: string; tom: string; duracao: number;
  letra?: string; cifra?: string;
};

const MOMENTOS: Record<string, string> = {
  entrada: 'Entrada', gloria: 'Glória', salmo: 'Salmo', aleluia: 'Aleluia',
  ofertorio: 'Ofertório', sanctus: 'Santo', comunhao: 'Comunhão',
  acao_gracas: 'Ação de Graças', saida: 'Saída',
};

const DIFICULDADE_COR: Record<string, string> = {
  basico: '#16A34A', intermediario: '#D97706', avancado: '#DC2626',
};

export default function BibliotecaPage() {
  const [cantos, setCantos] = useState<Canto[]>([]);
  const [total, setTotal] = useState(0);
  const [pagina, setPagina] = useState(1);
  const [carregando, setCarregando] = useState(true);
  const [selecionado, setSelecionado] = useState<Canto | null>(null);
  const [aba, setAba] = useState<'letra' | 'cifra'>('letra');
  const [filtros, setFiltros] = useState({ busca: '', estilo: '', dificuldade: '', momento: '' });

  async function buscar(pg = 1, f = filtros) {
    setCarregando(true);
    const p = new URLSearchParams({ page: String(pg), limit: '18' });
    if (f.busca) p.set('busca', f.busca);
    if (f.estilo) p.set('estilo', f.estilo);
    if (f.dificuldade) p.set('dificuldade', f.dificuldade);
    if (f.momento) p.set('momentoMissa', f.momento);
    const res = await apiFetch(`/api/cantos?${p}`);
    const data = await res.json();
    if (data.success) { setCantos(data.dados); setTotal(data.total); }
    setCarregando(false);
  }

  useEffect(() => { buscar(1); setPagina(1); }, [filtros]);

  function setFiltro(campo: string, valor: string) {
    setFiltros(f => ({ ...f, [campo]: valor }));
  }

  function fmt(s: number) { return s > 0 ? `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}` : ''; }

  const totalPaginas = Math.ceil(total / 18);

  return (
    <AppLayout>
      {/* Header estilo Cifra Club — busca sempre visível */}
      <div className="border-b px-8 py-4 sticky top-0 z-10"
        style={{ background: 'var(--card-bg)', borderColor: 'var(--border)' }}>
        <div className="flex items-center gap-4 max-w-6xl">
          <div className="flex-1 relative">
            <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400">🔍</span>
            <input
              type="text"
              placeholder="Buscar cantos, compositores..."
              value={filtros.busca}
              onChange={e => setFiltro('busca', e.target.value)}
              className="w-full pl-9 pr-4 py-2.5 rounded-xl text-sm focus:outline-none focus:ring-2"
              style={{ background: 'var(--page-bg)', border: '1.5px solid var(--border)', color: 'var(--text)' }}
            />
          </div>
          <select value={filtros.estilo} onChange={e => setFiltro('estilo', e.target.value)}
            className="px-3 py-2.5 rounded-xl text-sm focus:outline-none cursor-pointer"
            style={{ background: 'var(--page-bg)', border: '1.5px solid var(--border)', color: 'var(--text)' }}>
            <option value="">Todos os estilos</option>
            <option value="solene">🕊️ Solene</option>
            <option value="carismatico">🔥 Carismático</option>
          </select>
          <select value={filtros.dificuldade} onChange={e => setFiltro('dificuldade', e.target.value)}
            className="px-3 py-2.5 rounded-xl text-sm focus:outline-none cursor-pointer"
            style={{ background: 'var(--page-bg)', border: '1.5px solid var(--border)', color: 'var(--text)' }}>
            <option value="">Dificuldade</option>
            <option value="basico">Básico</option>
            <option value="intermediario">Intermediário</option>
            <option value="avancado">Avançado</option>
          </select>
          <select value={filtros.momento} onChange={e => setFiltro('momento', e.target.value)}
            className="px-3 py-2.5 rounded-xl text-sm focus:outline-none cursor-pointer"
            style={{ background: 'var(--page-bg)', border: '1.5px solid var(--border)', color: 'var(--text)' }}>
            <option value="">Momento</option>
            {Object.entries(MOMENTOS).map(([v, l]) => <option key={v} value={v}>{l}</option>)}
          </select>
        </div>
      </div>

      <div className="flex h-[calc(100vh-65px)]">
        {/* Lista */}
        <div className={`overflow-y-auto p-6 ${selecionado ? 'w-1/2' : 'w-full max-w-6xl'}`}>
          <div className="flex items-center justify-between mb-4">
            <p className="text-sm font-medium" style={{ color: 'var(--text-muted)' }}>
              {carregando ? 'Buscando...' : `${total} canto${total !== 1 ? 's' : ''} encontrado${total !== 1 ? 's' : ''}`}
            </p>
          </div>

          {carregando ? (
            <div className="grid grid-cols-3 gap-3">
              {Array.from({ length: 9 }).map((_, i) => (
                <div key={i} className="rounded-xl p-4 animate-pulse h-28"
                  style={{ background: 'var(--card-bg)', border: '1px solid var(--border)' }} />
              ))}
            </div>
          ) : cantos.length === 0 ? (
            <div className="text-center py-20">
              <p className="text-4xl mb-3">🎵</p>
              <p className="font-semibold" style={{ color: 'var(--text)' }}>Nenhum canto encontrado</p>
              <p className="text-sm mt-1" style={{ color: 'var(--text-muted)' }}>Tente outros filtros</p>
            </div>
          ) : (
            <div className="grid grid-cols-3 gap-3">
              {cantos.map((c) => (
                <button key={c.id} onClick={() => { setSelecionado(s => s?.id === c.id ? null : c); setAba('letra'); }}
                  className="text-left rounded-xl p-4 border transition-all hover:shadow-md group"
                  style={{
                    background: selecionado?.id === c.id ? 'var(--primary-light)' : 'var(--card-bg)',
                    borderColor: selecionado?.id === c.id ? 'var(--primary)' : 'var(--border)',
                  }}>
                  <div className="w-10 h-10 rounded-lg flex items-center justify-center text-base mb-3 shrink-0"
                    style={{ background: c.estilo === 'solene' ? 'var(--solene-bg)' : 'var(--carismatico-bg)' }}>
                    🎵
                  </div>
                  <p className="font-semibold text-sm leading-snug mb-0.5 group-hover:text-blue-700 transition line-clamp-2"
                    style={{ color: 'var(--text)' }}>{c.titulo}</p>
                  <p className="text-xs mb-3 truncate" style={{ color: 'var(--text-muted)' }}>{c.compositor}</p>
                  <div className="flex items-center justify-between">
                    <span className="text-xs px-2 py-0.5 rounded-full font-medium"
                      style={{
                        background: c.estilo === 'solene' ? 'var(--solene-bg)' : 'var(--carismatico-bg)',
                        color: c.estilo === 'solene' ? 'var(--solene)' : 'var(--carismatico)',
                      }}>
                      {c.estilo === 'solene' ? 'Solene' : 'Carism.'}
                    </span>
                    <div className="flex items-center gap-2">
                      {c.tom && <span className="text-xs" style={{ color: 'var(--text-muted)' }}>{c.tom}</span>}
                      <span className="text-xs font-medium" style={{ color: DIFICULDADE_COR[c.dificuldade] }}>
                        {c.dificuldade?.charAt(0).toUpperCase()}
                      </span>
                    </div>
                  </div>
                </button>
              ))}
            </div>
          )}

          {/* Paginação */}
          {totalPaginas > 1 && (
            <div className="flex justify-center items-center gap-2 mt-8">
              <button disabled={pagina === 1}
                onClick={() => { setPagina(p => p - 1); buscar(pagina - 1); }}
                className="px-4 py-2 rounded-lg text-sm font-medium transition disabled:opacity-30"
                style={{ background: 'var(--card-bg)', border: '1px solid var(--border)', color: 'var(--text)' }}>
                ← Anterior
              </button>
              <span className="text-sm px-3" style={{ color: 'var(--text-muted)' }}>{pagina} / {totalPaginas}</span>
              <button disabled={pagina === totalPaginas}
                onClick={() => { setPagina(p => p + 1); buscar(pagina + 1); }}
                className="px-4 py-2 rounded-lg text-sm font-medium transition disabled:opacity-30"
                style={{ background: 'var(--card-bg)', border: '1px solid var(--border)', color: 'var(--text)' }}>
                Próxima →
              </button>
            </div>
          )}
        </div>

        {/* Painel de detalhe — estilo Letras.mus.br */}
        {selecionado && (
          <div className="w-1/2 border-l overflow-y-auto"
            style={{ background: 'var(--card-bg)', borderColor: 'var(--border)' }}>
            <div className="sticky top-0 z-10 px-6 py-4 border-b"
              style={{ background: 'var(--card-bg)', borderColor: 'var(--border)' }}>
              <div className="flex items-start justify-between mb-3">
                <div>
                  <h3 className="font-bold text-lg leading-tight" style={{ color: 'var(--text)' }}>
                    {selecionado.titulo}
                  </h3>
                  <p className="text-sm mt-0.5" style={{ color: 'var(--text-muted)' }}>{selecionado.compositor}</p>
                </div>
                <button onClick={() => setSelecionado(null)}
                  className="text-gray-400 hover:text-gray-600 text-lg leading-none p-1">✕</button>
              </div>
              <div className="flex items-center gap-2">
                <div className="flex rounded-lg overflow-hidden border" style={{ borderColor: 'var(--border)' }}>
                  {(['letra', 'cifra'] as const).map(t => (
                    <button key={t} onClick={() => setAba(t)}
                      className="px-4 py-1.5 text-sm font-medium transition"
                      style={{
                        background: aba === t ? 'var(--primary)' : 'transparent',
                        color: aba === t ? '#fff' : 'var(--text-muted)',
                      }}>
                      {t.charAt(0).toUpperCase() + t.slice(1)}
                    </button>
                  ))}
                </div>
                <span className="text-xs px-2 py-1 rounded-full"
                  style={{ background: 'var(--page-bg)', color: 'var(--text-muted)' }}>
                  Tom: {selecionado.tom || '—'}
                </span>
                {selecionado.duracao > 0 && (
                  <span className="text-xs" style={{ color: 'var(--text-muted)' }}>⏱ {fmt(selecionado.duracao)}</span>
                )}
              </div>
            </div>
            <div className="px-8 py-6">
              <pre className="text-sm leading-loose whitespace-pre-wrap font-sans"
                style={{ color: 'var(--text-secondary)', fontFamily: 'inherit' }}>
                {aba === 'letra'
                  ? (selecionado.letra || 'Letra não disponível.')
                  : (selecionado.cifra || 'Cifra não disponível.')}
              </pre>
            </div>
          </div>
        )}
      </div>
    </AppLayout>
  );
}
