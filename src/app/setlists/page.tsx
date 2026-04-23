'use client';

import { useEffect, useState } from 'react';
import AppLayout from '@/components/AppLayout';
import { apiFetch } from '@/lib/api';
import { useRouter } from 'next/navigation';

type Setlist = {
  id: string; titulo: string; data: string; estilo: string;
  duracao: number; linkPublico: string; cantos: any[];
};

export default function SetlistsPage() {
  const router = useRouter();
  const [setlists, setSetlists] = useState<Setlist[]>([]);
  const [carregando, setCarregando] = useState(true);
  const [modal, setModal] = useState(false);
  const [form, setForm] = useState({ titulo: '', data: new Date().toISOString().split('T')[0], estilo: 'solene' });
  const [erro, setErro] = useState('');
  const [salvando, setSalvando] = useState(false);

  async function carregar() {
    setCarregando(true);
    const res = await apiFetch('/api/setlists');
    const data = await res.json();
    if (data.success) setSetlists(data.dados);
    setCarregando(false);
  }

  useEffect(() => { carregar(); }, []);

  async function criar(e: React.FormEvent) {
    e.preventDefault();
    setErro(''); setSalvando(true);
    const res = await apiFetch('/api/setlists', { method: 'POST', body: JSON.stringify(form) });
    const data = await res.json();
    setSalvando(false);
    if (!res.ok) { setErro(data.erro || 'Erro ao criar'); return; }
    setModal(false);
    router.push(`/setlists/${data.dados.id}`);
  }

  async function deletar(id: string) {
    if (!confirm('Excluir esta setlist?')) return;
    await apiFetch(`/api/setlists/${id}`, { method: 'DELETE' });
    carregar();
  }

  const fmtData = (iso: string) => new Date(iso).toLocaleDateString('pt-BR', { day: '2-digit', month: 'short', year: 'numeric' });
  const fmtMin = (s: number) => s > 0 ? `${Math.floor(s / 60)} min` : null;

  return (
    <AppLayout>
      <div className="p-8 max-w-4xl">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h2 className="text-2xl font-bold" style={{ color: 'var(--text)' }}>Minhas Setlists</h2>
            <p className="text-sm mt-1" style={{ color: 'var(--text-muted)' }}>
              {setlists.length} setlist{setlists.length !== 1 ? 's' : ''}
            </p>
          </div>
          <button onClick={() => setModal(true)}
            className="flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold text-white transition hover:opacity-90"
            style={{ background: 'var(--primary)' }}>
            <span>+</span> Nova setlist
          </button>
        </div>

        {/* Modal */}
        {modal && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4"
            onClick={e => e.target === e.currentTarget && setModal(false)}>
            <div className="rounded-2xl p-6 w-full max-w-md shadow-2xl"
              style={{ background: 'var(--card-bg)' }}>
              <h3 className="text-lg font-bold mb-5" style={{ color: 'var(--text)' }}>Nova Setlist</h3>
              {erro && <div className="mb-4 p-3 rounded-lg text-sm" style={{ background: '#FEF2F2', color: 'var(--danger)' }}>{erro}</div>}
              <form onSubmit={criar} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium mb-1.5" style={{ color: 'var(--text-secondary)' }}>Título</label>
                  <input type="text" value={form.titulo} required
                    onChange={e => setForm(f => ({ ...f, titulo: e.target.value }))}
                    placeholder="Ex: Missa do domingo"
                    className="w-full px-4 py-2.5 rounded-xl text-sm focus:outline-none focus:ring-2"
                    style={{ background: 'var(--page-bg)', border: '1.5px solid var(--border)', color: 'var(--text)' }} />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1.5" style={{ color: 'var(--text-secondary)' }}>Data</label>
                  <input type="date" value={form.data} required
                    onChange={e => setForm(f => ({ ...f, data: e.target.value }))}
                    className="w-full px-4 py-2.5 rounded-xl text-sm focus:outline-none focus:ring-2"
                    style={{ background: 'var(--page-bg)', border: '1.5px solid var(--border)', color: 'var(--text)' }} />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-2" style={{ color: 'var(--text-secondary)' }}>Estilo</label>
                  <div className="grid grid-cols-2 gap-3">
                    {[{ v: 'solene', icon: '🕊️', l: 'Solene' }, { v: 'carismatico', icon: '🔥', l: 'Carismático' }].map(op => (
                      <button key={op.v} type="button" onClick={() => setForm(f => ({ ...f, estilo: op.v }))}
                        className="py-3 rounded-xl border-2 text-sm font-medium transition"
                        style={{
                          borderColor: form.estilo === op.v ? 'var(--primary)' : 'var(--border)',
                          background: form.estilo === op.v ? 'var(--primary-light)' : 'transparent',
                          color: form.estilo === op.v ? 'var(--primary)' : 'var(--text-muted)',
                        }}>
                        {op.icon} {op.l}
                      </button>
                    ))}
                  </div>
                </div>
                <div className="flex gap-3 pt-1">
                  <button type="button" onClick={() => setModal(false)}
                    className="flex-1 py-2.5 rounded-xl text-sm font-medium transition"
                    style={{ border: '1.5px solid var(--border)', color: 'var(--text-muted)' }}>
                    Cancelar
                  </button>
                  <button type="submit" disabled={salvando}
                    className="flex-1 py-2.5 rounded-xl text-sm font-semibold text-white transition disabled:opacity-50"
                    style={{ background: 'var(--primary)' }}>
                    {salvando ? 'Criando...' : 'Criar →'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* Lista */}
        {carregando ? (
          <div className="space-y-3">
            {[1, 2, 3].map(i => (
              <div key={i} className="h-24 rounded-xl animate-pulse" style={{ background: 'var(--card-bg)', border: '1px solid var(--border)' }} />
            ))}
          </div>
        ) : setlists.length === 0 ? (
          <div className="text-center py-20 rounded-2xl border-2 border-dashed" style={{ borderColor: 'var(--border)' }}>
            <p className="text-5xl mb-4">📋</p>
            <p className="font-semibold text-lg" style={{ color: 'var(--text)' }}>Nenhuma setlist ainda</p>
            <p className="text-sm mt-1 mb-6" style={{ color: 'var(--text-muted)' }}>Crie sua primeira setlist para a próxima missa</p>
            <button onClick={() => setModal(true)}
              className="px-6 py-2.5 rounded-xl text-sm font-semibold text-white"
              style={{ background: 'var(--primary)' }}>
              + Criar primeira setlist
            </button>
          </div>
        ) : (
          <div className="space-y-3">
            {setlists.map(s => (
              <div key={s.id} className="rounded-xl border p-5 flex items-center justify-between transition hover:shadow-md group"
                style={{ background: 'var(--card-bg)', borderColor: 'var(--border)' }}>
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 rounded-xl flex items-center justify-center text-xl shrink-0"
                    style={{ background: s.estilo === 'solene' ? 'var(--solene-bg)' : 'var(--carismatico-bg)' }}>
                    {s.estilo === 'solene' ? '🕊️' : '🔥'}
                  </div>
                  <div>
                    <p className="font-semibold group-hover:text-blue-700 transition" style={{ color: 'var(--text)' }}>
                      {s.titulo}
                    </p>
                    <div className="flex items-center gap-3 mt-0.5">
                      <span className="text-sm" style={{ color: 'var(--text-muted)' }}>{fmtData(s.data)}</span>
                      <span className="text-xs px-2 py-0.5 rounded-full"
                        style={{ background: s.estilo === 'solene' ? 'var(--solene-bg)' : 'var(--carismatico-bg)', color: s.estilo === 'solene' ? 'var(--solene)' : 'var(--carismatico)' }}>
                        {s.estilo === 'solene' ? 'Solene' : 'Carismático'}
                      </span>
                      <span className="text-sm" style={{ color: 'var(--text-muted)' }}>{s.cantos?.length || 0} cantos</span>
                      {fmtMin(s.duracao) && <span className="text-sm" style={{ color: 'var(--text-muted)' }}>⏱ {fmtMin(s.duracao)}</span>}
                    </div>
                  </div>
                </div>
                <div className="flex gap-2">
                  <button onClick={() => router.push(`/setlists/${s.id}`)}
                    className="px-4 py-2 rounded-lg text-sm font-medium text-white transition hover:opacity-90"
                    style={{ background: 'var(--primary)' }}>
                    Abrir
                  </button>
                  <button onClick={() => deletar(s.id)}
                    className="px-3 py-2 rounded-lg text-sm transition hover:bg-red-50"
                    style={{ border: '1px solid var(--border)', color: 'var(--text-muted)' }}>
                    🗑️
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </AppLayout>
  );
}
