'use client';

import { useEffect, useState } from 'react';
import AppLayout from '@/components/AppLayout';
import { apiFetch } from '@/lib/api';
import { Heart, Plus, Zap, X, CheckCircle2 } from 'lucide-react';
import { useToast } from '@/components/Toast';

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

type CifraImportada = { titulo: string; compositor: string; cifra: string; tom: string; linkOrigem: string };

const MOMENTOS_LISTA = Object.keys({
  entrada: '', gloria: '', salmo: '', aleluia: '',
  ofertorio: '', sanctus: '', comunhao: '', acao_gracas: '', saida: '',
});

export default function BibliotecaPage() {
  const { toast } = useToast();
  const [cantos, setCantos] = useState<Canto[]>([]);
  const [total, setTotal] = useState(0);
  const [pagina, setPagina] = useState(1);
  const [carregando, setCarregando] = useState(true);
  const [selecionado, setSelecionado] = useState<Canto | null>(null);
  const [aba, setAba] = useState<'letra' | 'cifra'>('letra');
  const [filtros, setFiltros] = useState({ busca: '', estilo: '', dificuldade: '', momento: '' });

  // Importar Cifra Club
  const [modalCifra, setModalCifra] = useState(false);
  const [cifraUrl, setCifraUrl] = useState('');
  const [buscandoCifra, setBuscandoCifra] = useState(false);
  const [cifraImportada, setCifraImportada] = useState<CifraImportada | null>(null);
  const [formCifra, setFormCifra] = useState({
    titulo: '', compositor: '', estilo: 'solene', dificuldade: 'basico',
    momentoMissa: 'entrada', tom: '', cifra: '', instrumento: 'violao',
  });
  const [salvandoCifra, setSalvandoCifra] = useState(false);

  async function buscarCifra() {
    if (!cifraUrl.includes('cifraclub.com.br')) {
      toast('Informe uma URL válida do Cifra Club', 'error'); return;
    }
    setBuscandoCifra(true);
    try {
      const res = await apiFetch('/api/cantos/importar-cifra', { method: 'POST', body: JSON.stringify({ url: cifraUrl }) });
      const data = await res.json();
      if (data.success) {
        setCifraImportada(data.dados);
        setFormCifra(f => ({ ...f, titulo: data.dados.titulo, compositor: data.dados.compositor, tom: data.dados.tom, cifra: data.dados.cifra }));
      } else {
        toast(data.erro || 'Erro ao buscar cifra', 'error');
      }
    } catch {
      toast('Erro de conexão', 'error');
    }
    setBuscandoCifra(false);
  }

  async function salvarCifraImportada() {
    if (!formCifra.titulo || !formCifra.compositor) { toast('Preencha título e compositor', 'error'); return; }
    setSalvandoCifra(true);
    try {
      const res = await apiFetch('/api/cantos', {
        method: 'POST',
        body: JSON.stringify({ ...formCifra, duracao: 0, letra: '', notas: cifraImportada?.linkOrigem ? `Importado de: ${cifraImportada.linkOrigem}` : '' }),
      });
      const data = await res.json();
      if (data.success) {
        toast('Canto importado com sucesso!');
        setModalCifra(false); setCifraUrl(''); setCifraImportada(null);
        buscar(1);
      } else {
        toast(data.erro || 'Erro ao salvar', 'error');
      }
    } catch {
      toast('Erro ao salvar', 'error');
    }
    setSalvandoCifra(false);
  }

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
          <button onClick={() => { setModalCifra(true); setCifraImportada(null); setCifraUrl(''); }}
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-black text-white transition hover:opacity-90 shrink-0"
            style={{ background: '#F59E0B' }}>
            <Zap size={14} fill="currentColor" /> IMPORTAR CIFRA CLUB
          </button>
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
                <div key={c.id}
                  className="relative rounded-xl border transition-all hover:shadow-md group cursor-pointer"
                  style={{
                    background: selecionado?.id === c.id ? 'var(--primary-light)' : 'var(--card-bg)',
                    borderColor: selecionado?.id === c.id ? 'var(--primary)' : 'var(--border)',
                  }}>
                  <button onClick={() => { setSelecionado(s => s?.id === c.id ? null : c); setAba('letra'); }}
                    className="text-left w-full p-4">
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
                  {/* Hover actions */}
                  <div className="absolute top-2 right-2 flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                    <button title="Favoritar"
                      className="w-7 h-7 rounded-lg flex items-center justify-center transition hover:scale-110"
                      style={{ background: 'var(--card-bg)', border: '1px solid var(--border)', color: '#EC4899' }}
                      onClick={e => e.stopPropagation()}>
                      <Heart size={13} />
                    </button>
                    <button title="Adicionar à setlist"
                      className="w-7 h-7 rounded-lg flex items-center justify-center transition hover:scale-110"
                      style={{ background: 'var(--primary)', color: '#fff' }}
                      onClick={e => e.stopPropagation()}>
                      <Plus size={13} />
                    </button>
                  </div>
                </div>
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

      {/* Modal importar Cifra Club */}
      {modalCifra && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4" style={{ background: 'rgba(0,0,0,0.5)' }}>
          <div className="w-full max-w-2xl rounded-2xl shadow-2xl overflow-hidden" style={{ background: 'var(--card-bg)' }}>
            <div className="flex items-center justify-between px-6 py-4 border-b" style={{ borderColor: 'var(--border)', background: '#F59E0B' }}>
              <div className="flex items-center gap-2 text-white font-black text-sm">
                <Zap size={16} fill="white" /> Importar do Cifra Club
              </div>
              <button onClick={() => setModalCifra(false)}><X size={20} className="text-white" /></button>
            </div>

            <div className="p-6 space-y-4 max-h-[80vh] overflow-y-auto">
              <div>
                <label className="text-xs font-semibold mb-1 block" style={{ color: 'var(--text-secondary)' }}>
                  URL da cifra no Cifra Club
                </label>
                <div className="flex gap-2">
                  <input value={cifraUrl} onChange={e => setCifraUrl(e.target.value)}
                    placeholder="https://www.cifraclub.com.br/artista/musica/"
                    className="flex-1 px-3 py-2.5 rounded-lg text-sm focus:outline-none"
                    style={{ background: 'var(--page-bg)', border: '1.5px solid var(--border)', color: 'var(--text)' }} />
                  <button onClick={buscarCifra} disabled={buscandoCifra || !cifraUrl}
                    className="px-4 py-2.5 rounded-lg text-sm font-bold text-white disabled:opacity-50 transition hover:opacity-90"
                    style={{ background: '#F59E0B' }}>
                    {buscandoCifra ? 'Buscando...' : 'Buscar'}
                  </button>
                </div>
                <p className="text-xs mt-1" style={{ color: 'var(--text-muted)' }}>
                  Cole a URL da música no Cifra Club. Título, compositor e cifra serão preenchidos automaticamente.
                </p>
              </div>

              {cifraImportada && (
                <>
                  <div className="flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-semibold"
                    style={{ background: '#ECFDF5', color: '#065F46' }}>
                    <CheckCircle2 size={16} /> Dados importados! Revise e salve na biblioteca.
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    {[
                      { key: 'titulo', label: 'Título *', type: 'input' },
                      { key: 'compositor', label: 'Compositor *', type: 'input' },
                      { key: 'tom', label: 'Tom', type: 'input', placeholder: 'Ex: G, Am, D...' },
                    ].map(({ key, label, placeholder }) => (
                      <div key={key}>
                        <label className="text-xs font-semibold mb-1 block" style={{ color: 'var(--text-secondary)' }}>{label}</label>
                        <input value={(formCifra as any)[key]} onChange={e => setFormCifra(f => ({ ...f, [key]: e.target.value }))}
                          placeholder={placeholder}
                          className="w-full px-3 py-2 rounded-lg text-sm focus:outline-none"
                          style={{ background: 'var(--page-bg)', border: '1.5px solid var(--border)', color: 'var(--text)' }} />
                      </div>
                    ))}
                    <div>
                      <label className="text-xs font-semibold mb-1 block" style={{ color: 'var(--text-secondary)' }}>Momento da Missa</label>
                      <select value={formCifra.momentoMissa} onChange={e => setFormCifra(f => ({ ...f, momentoMissa: e.target.value }))}
                        className="w-full px-3 py-2 rounded-lg text-sm focus:outline-none cursor-pointer"
                        style={{ background: 'var(--page-bg)', border: '1.5px solid var(--border)', color: 'var(--text)' }}>
                        {MOMENTOS_LISTA.map(m => <option key={m} value={m}>{MOMENTOS[m] || m}</option>)}
                      </select>
                    </div>
                    <div>
                      <label className="text-xs font-semibold mb-1 block" style={{ color: 'var(--text-secondary)' }}>Estilo</label>
                      <select value={formCifra.estilo} onChange={e => setFormCifra(f => ({ ...f, estilo: e.target.value }))}
                        className="w-full px-3 py-2 rounded-lg text-sm focus:outline-none cursor-pointer"
                        style={{ background: 'var(--page-bg)', border: '1.5px solid var(--border)', color: 'var(--text)' }}>
                        <option value="solene">Solene</option>
                        <option value="carismatico">Carismático</option>
                        <option value="ambos">Ambos</option>
                      </select>
                    </div>
                    <div>
                      <label className="text-xs font-semibold mb-1 block" style={{ color: 'var(--text-secondary)' }}>Dificuldade</label>
                      <select value={formCifra.dificuldade} onChange={e => setFormCifra(f => ({ ...f, dificuldade: e.target.value }))}
                        className="w-full px-3 py-2 rounded-lg text-sm focus:outline-none cursor-pointer"
                        style={{ background: 'var(--page-bg)', border: '1.5px solid var(--border)', color: 'var(--text)' }}>
                        <option value="basico">Básico</option>
                        <option value="intermediario">Intermediário</option>
                        <option value="avancado">Avançado</option>
                      </select>
                    </div>
                  </div>
                  {formCifra.cifra && (
                    <div>
                      <label className="text-xs font-semibold mb-1 block" style={{ color: 'var(--text-secondary)' }}>
                        Cifra importada (prévia)
                      </label>
                      <pre className="text-xs p-3 rounded-lg overflow-auto max-h-40 font-mono leading-relaxed"
                        style={{ background: 'var(--page-bg)', border: '1px solid var(--border)', color: 'var(--text-secondary)' }}>
                        {formCifra.cifra.slice(0, 600)}{formCifra.cifra.length > 600 ? '\n...' : ''}
                      </pre>
                    </div>
                  )}
                  <button onClick={salvarCifraImportada} disabled={salvandoCifra}
                    className="w-full py-3 rounded-xl text-sm font-bold text-white disabled:opacity-50 transition hover:opacity-90"
                    style={{ background: 'var(--primary)' }}>
                    {salvandoCifra ? 'Salvando...' : '💾 Salvar na Biblioteca'}
                  </button>
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </AppLayout>
  );
}
