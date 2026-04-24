'use client';

import { useEffect, useState } from 'react';
import AppLayout from '@/components/AppLayout';
import { apiFetch } from '@/lib/api';
import {
  Trophy, MapPin, Video, Plus, ChevronRight, CheckCircle2,
  Calendar, Trash2, X, ExternalLink
} from 'lucide-react';

type MinisterioVideoItem = { id: string; url: string; titulo: string; _count?: { amens: number } };
type Evento = { id: string; titulo: string; data: string; local?: string };
type Ministerio = {
  id: string; nome: string; paroquia: string; cidade?: string; estado?: string;
  descricao?: string; pontos: number; ranking: number;
  videos: MinisterioVideoItem[]; eventos: Evento[];
  _count: { videos: number; eventos: number };
  usuario: { nome: string };
};

function youtubeThumb(url: string) {
  const id = url.match(/(?:v=|youtu\.be\/)([^&?/]+)/)?.[1];
  return id ? `https://img.youtube.com/vi/${id}/mqdefault.jpg` : null;
}

function youtubeEmbed(url: string) {
  const id = url.match(/(?:v=|youtu\.be\/)([^&?/]+)/)?.[1];
  return id ? `https://www.youtube.com/embed/${id}` : null;
}

function fmtData(iso: string) {
  return new Date(iso).toLocaleDateString('pt-BR', { day: '2-digit', month: 'short', year: 'numeric' });
}

export default function ComunidadePage() {
  const [ministerios, setMinisterios] = useState<Ministerio[]>([]);
  const [carregando, setCarregando] = useState(true);
  const [selecionado, setSelecionado] = useState<Ministerio | null>(null);
  const [meus, setMeus] = useState<Ministerio[]>([]);
  const [aba, setAba] = useState<'ranking' | 'meu'>('ranking');
  const [modalCadastro, setModalCadastro] = useState(false);
  const [modalVideo, setModalVideo] = useState(false);
  const [modalEvento, setModalEvento] = useState(false);
  const [videoEmbed, setVideoEmbed] = useState<string | null>(null);
  const [form, setForm] = useState({ nome: '', paroquia: '', cidade: '', estado: '', descricao: '' });
  const [formVideo, setFormVideo] = useState({ url: '', titulo: '' });
  const [formEvento, setFormEvento] = useState({ titulo: '', data: '', local: '' });
  const [salvando, setSalvando] = useState(false);

  async function carregarTodos() {
    const res = await apiFetch('/api/ministerios/todos');
    const data = await res.json();
    if (data.success) setMinisterios(data.dados);
    setCarregando(false);
  }

  async function carregarMeus() {
    const res = await apiFetch('/api/ministerios');
    const data = await res.json();
    if (data.success) setMeus(data.dados);
  }

  useEffect(() => { carregarTodos(); carregarMeus(); }, []);

  async function cadastrar() {
    if (!form.nome || !form.paroquia) return;
    setSalvando(true);
    const res = await apiFetch('/api/ministerios', { method: 'POST', body: JSON.stringify(form) });
    const data = await res.json();
    if (data.success) { setModalCadastro(false); setForm({ nome: '', paroquia: '', cidade: '', estado: '', descricao: '' }); carregarMeus(); carregarTodos(); }
    setSalvando(false);
  }

  async function adicionarVideo(ministerioId: string) {
    if (!formVideo.url || !formVideo.titulo) return;
    setSalvando(true);
    await apiFetch(`/api/ministerios/${ministerioId}/videos`, { method: 'POST', body: JSON.stringify(formVideo) });
    setModalVideo(false); setFormVideo({ url: '', titulo: '' });
    carregarMeus(); carregarTodos();
    setSalvando(false);
  }

  async function adicionarEvento(ministerioId: string) {
    if (!formEvento.titulo || !formEvento.data) return;
    setSalvando(true);
    await apiFetch(`/api/ministerios/${ministerioId}/eventos`, { method: 'POST', body: JSON.stringify(formEvento) });
    setModalEvento(false); setFormEvento({ titulo: '', data: '', local: '' });
    carregarMeus();
    setSalvando(false);
  }

  async function removerVideo(ministerioId: string, videoId: string) {
    await apiFetch(`/api/ministerios/${ministerioId}/videos/${videoId}`, { method: 'DELETE' });
    carregarMeus();
  }

  async function removerEvento(ministerioId: string, eventoId: string) {
    await apiFetch(`/api/ministerios/${ministerioId}/eventos/${eventoId}`, { method: 'DELETE' });
    carregarMeus();
  }

  const medalha = (r: number) => r === 1 ? '🥇' : r === 2 ? '🥈' : r === 3 ? '🥉' : `#${r}`;

  return (
    <AppLayout>
      <div className="max-w-6xl mx-auto px-6 py-6">
        {/* Abas */}
        <div className="flex items-center justify-between mb-6">
          <div className="flex rounded-xl overflow-hidden border" style={{ borderColor: 'var(--border)' }}>
            {(['ranking', 'meu'] as const).map(t => (
              <button key={t} onClick={() => setAba(t)}
                className="px-5 py-2 text-sm font-semibold transition"
                style={{
                  background: aba === t ? 'var(--primary)' : 'var(--card-bg)',
                  color: aba === t ? '#fff' : 'var(--text-muted)',
                }}>
                {t === 'ranking' ? '🏆 Ranking' : '⛪ Meu Ministério'}
              </button>
            ))}
          </div>
          <button onClick={() => setModalCadastro(true)}
            className="flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-bold text-white transition hover:opacity-90"
            style={{ background: 'var(--primary)' }}>
            <Plus size={16} /> Cadastrar Ministério
          </button>
        </div>

        {aba === 'ranking' && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Leaderboard */}
            <div className="lg:col-span-2 space-y-3">
              <div className="rounded-xl border overflow-hidden" style={{ background: 'var(--card-bg)', borderColor: 'var(--border)' }}>
                <div className="px-5 py-3 border-b flex items-center gap-2" style={{ borderColor: 'var(--border)', background: 'var(--page-bg)' }}>
                  <Trophy size={16} style={{ color: 'var(--accent)' }} />
                  <span className="font-bold text-sm" style={{ color: 'var(--text)' }}>Leaderboard de Engajamento</span>
                  <span className="ml-auto text-xs" style={{ color: 'var(--text-muted)' }}>Atualizado em tempo real</span>
                </div>
                {carregando ? (
                  <div className="p-8 text-center" style={{ color: 'var(--text-muted)' }}>Carregando...</div>
                ) : ministerios.length === 0 ? (
                  <div className="p-8 text-center">
                    <p className="text-2xl mb-2">⛪</p>
                    <p className="text-sm font-semibold" style={{ color: 'var(--text)' }}>Nenhum ministério cadastrado ainda</p>
                    <p className="text-xs mt-1" style={{ color: 'var(--text-muted)' }}>Seja o primeiro a cadastrar o seu!</p>
                  </div>
                ) : ministerios.map(m => (
                  <button key={m.id} onClick={() => setSelecionado(s => s?.id === m.id ? null : m)}
                    className="w-full flex items-center gap-4 px-5 py-4 border-b text-left transition hover:bg-gray-50 last:border-0"
                    style={{ borderColor: 'var(--border-light)', background: selecionado?.id === m.id ? 'var(--primary-light)' : undefined }}>
                    <span className="text-xl w-8 shrink-0">{medalha(m.ranking)}</span>
                    <div className="w-10 h-10 rounded-full flex items-center justify-center text-white text-sm font-bold shrink-0"
                      style={{ background: 'var(--primary)' }}>
                      {m.nome.charAt(0)}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-bold text-sm" style={{ color: 'var(--text)' }}>{m.nome}</p>
                      <div className="flex items-center gap-1 text-xs" style={{ color: 'var(--text-muted)' }}>
                        <MapPin size={11} /> {m.paroquia}{m.cidade ? ` · ${m.cidade}` : ''}
                      </div>
                    </div>
                    <div className="text-right shrink-0">
                      <p className="font-black text-sm" style={{ color: 'var(--primary)' }}>{m.pontos} pts</p>
                      <p className="text-[10px] font-bold uppercase" style={{ color: 'var(--text-muted)' }}>
                        {m._count.videos} vídeos · {m._count.eventos} eventos
                      </p>
                    </div>
                    <ChevronRight size={16} style={{ color: 'var(--text-muted)' }} />
                  </button>
                ))}
              </div>
            </div>

            {/* Painel lateral */}
            <div className="space-y-4">
              {/* Como ganhar pontos */}
              <div className="rounded-xl border p-4" style={{ background: 'var(--card-bg)', borderColor: 'var(--border)' }}>
                <p className="font-bold text-sm mb-3 flex items-center gap-2" style={{ color: 'var(--text)' }}>
                  ✨ Como ganhar pontos?
                </p>
                <ul className="space-y-2 text-xs" style={{ color: 'var(--text-secondary)' }}>
                  {[
                    ['📹 Adicionar vídeo do YouTube', '20 pts'],
                    ['📅 Cadastrar evento', '5 pts'],
                    ['🙏 Receber "Amém" num vídeo', '2 pts'],
                  ].map(([acao, pts]) => (
                    <li key={acao} className="flex items-center justify-between">
                      <span className="flex items-center gap-2">
                        <CheckCircle2 size={13} className="text-emerald-500 shrink-0" /> {acao}
                      </span>
                      <span className="font-black" style={{ color: 'var(--primary)' }}>{pts}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Detalhe do selecionado */}
              {selecionado && (
                <div className="rounded-xl border overflow-hidden" style={{ background: 'var(--card-bg)', borderColor: 'var(--border)' }}>
                  <div className="px-4 py-3 border-b flex items-center justify-between" style={{ borderColor: 'var(--border)', background: 'var(--page-bg)' }}>
                    <span className="font-bold text-sm" style={{ color: 'var(--text)' }}>{selecionado.nome}</span>
                    <button onClick={() => setSelecionado(null)}><X size={16} style={{ color: 'var(--text-muted)' }} /></button>
                  </div>
                  {selecionado.descricao && (
                    <p className="px-4 pt-3 text-xs" style={{ color: 'var(--text-secondary)' }}>{selecionado.descricao}</p>
                  )}
                  {/* Próximos eventos */}
                  {selecionado.eventos.length > 0 && (
                    <div className="px-4 py-3">
                      <p className="text-xs font-bold mb-2 flex items-center gap-1" style={{ color: 'var(--text)' }}>
                        <Calendar size={12} /> Próximos eventos
                      </p>
                      {selecionado.eventos.slice(0, 3).map(ev => (
                        <div key={ev.id} className="text-xs py-1.5 border-b last:border-0" style={{ borderColor: 'var(--border-light)', color: 'var(--text-secondary)' }}>
                          <p className="font-medium">{ev.titulo}</p>
                          <p style={{ color: 'var(--text-muted)' }}>{fmtData(ev.data)}{ev.local ? ` · ${ev.local}` : ''}</p>
                        </div>
                      ))}
                    </div>
                  )}
                  {/* Vídeos */}
                  {selecionado.videos.length > 0 && (
                    <div className="px-4 pb-4">
                      <p className="text-xs font-bold mb-2 flex items-center gap-1" style={{ color: 'var(--text)' }}>
                        <Video size={12} /> Vídeos
                      </p>
                      {selecionado.videos.slice(0, 2).map(v => {
                        const thumb = youtubeThumb(v.url);
                        return (
                          <div key={v.id} className="flex items-center gap-2 mb-2">
                            {thumb ? (
                              <button onClick={() => setVideoEmbed(youtubeEmbed(v.url))}
                                className="w-16 h-10 rounded overflow-hidden shrink-0 relative group">
                                <img src={thumb} alt="" className="w-full h-full object-cover" />
                                <div className="absolute inset-0 flex items-center justify-center bg-black/30 group-hover:bg-black/50 transition">
                                  <span className="text-white text-xs">▶</span>
                                </div>
                              </button>
                            ) : null}
                            <div className="flex-1 min-w-0">
                              <p className="text-xs truncate font-medium" style={{ color: 'var(--text)' }}>{v.titulo}</p>
                              <p className="text-[10px]" style={{ color: 'var(--text-muted)' }}>
                                {v._count?.amens ?? 0} amém
                              </p>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        )}

        {aba === 'meu' && (
          <div className="space-y-6">
            {meus.length === 0 ? (
              <div className="rounded-2xl border p-10 text-center" style={{ background: 'var(--card-bg)', borderColor: 'var(--border)' }}>
                <p className="text-4xl mb-3">⛪</p>
                <p className="font-bold text-lg mb-1" style={{ color: 'var(--text)' }}>Você ainda não tem um ministério cadastrado</p>
                <p className="text-sm mb-5" style={{ color: 'var(--text-muted)' }}>Cadastre seu grupo de música e apareça no ranking da comunidade</p>
                <button onClick={() => setModalCadastro(true)}
                  className="px-6 py-2.5 rounded-xl text-sm font-bold text-white transition hover:opacity-90"
                  style={{ background: 'var(--primary)' }}>
                  Cadastrar meu ministério
                </button>
              </div>
            ) : meus.map(m => (
              <div key={m.id} className="rounded-xl border overflow-hidden" style={{ background: 'var(--card-bg)', borderColor: 'var(--border)' }}>
                {/* Header do ministério */}
                <div className="px-6 py-4 border-b flex items-center gap-4" style={{ borderColor: 'var(--border)', background: 'linear-gradient(135deg, var(--primary), #0a2d6e)' }}>
                  <div className="w-12 h-12 rounded-xl flex items-center justify-center text-white text-xl font-black"
                    style={{ background: 'rgba(255,255,255,0.15)' }}>
                    {m.nome.charAt(0)}
                  </div>
                  <div className="flex-1">
                    <p className="font-black text-white text-lg">{m.nome}</p>
                    <p className="text-blue-200 text-sm flex items-center gap-1">
                      <MapPin size={12} /> {m.paroquia}{m.cidade ? `, ${m.cidade}` : ''}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-white font-black text-xl">{m.pontos} pts</p>
                    <p className="text-blue-200 text-xs">Ranking geral</p>
                  </div>
                </div>

                <div className="p-6 grid grid-cols-1 md:grid-cols-2 gap-6">
                  {/* Vídeos */}
                  <div>
                    <div className="flex items-center justify-between mb-3">
                      <p className="font-bold text-sm flex items-center gap-2" style={{ color: 'var(--text)' }}>
                        <Video size={15} style={{ color: '#FF0000' }} /> Vídeos do YouTube
                      </p>
                      <button onClick={() => setModalVideo(true)}
                        className="flex items-center gap-1 text-xs font-bold px-2.5 py-1 rounded-lg transition hover:opacity-90 text-white"
                        style={{ background: 'var(--primary)' }}>
                        <Plus size={12} /> Adicionar
                      </button>
                    </div>
                    {m.videos.length === 0 ? (
                      <p className="text-xs text-center py-4" style={{ color: 'var(--text-muted)' }}>Nenhum vídeo ainda. Adicione links do YouTube!</p>
                    ) : m.videos.map(v => {
                      const thumb = youtubeThumb(v.url);
                      return (
                        <div key={v.id} className="flex items-center gap-3 py-2 border-b last:border-0 group"
                          style={{ borderColor: 'var(--border-light)' }}>
                          {thumb ? (
                            <button onClick={() => setVideoEmbed(youtubeEmbed(v.url))}
                              className="w-20 h-12 rounded overflow-hidden shrink-0 relative">
                              <img src={thumb} alt="" className="w-full h-full object-cover" />
                              <div className="absolute inset-0 flex items-center justify-center bg-black/30">
                                <span className="text-white text-xs">▶</span>
                              </div>
                            </button>
                          ) : (
                            <div className="w-20 h-12 rounded shrink-0 flex items-center justify-center"
                              style={{ background: 'var(--page-bg)' }}>
                              <Video size={20} style={{ color: '#FF0000' }} />
                            </div>
                          )}
                          <div className="flex-1 min-w-0">
                            <p className="text-xs font-medium truncate" style={{ color: 'var(--text)' }}>{v.titulo}</p>
                            <a href={v.url} target="_blank" rel="noreferrer"
                              className="text-[10px] flex items-center gap-1 hover:underline"
                              style={{ color: 'var(--primary)' }}>
                              <ExternalLink size={10} /> Ver no YouTube
                            </a>
                          </div>
                          <button onClick={() => removerVideo(m.id, v.id)}
                            className="opacity-0 group-hover:opacity-100 transition p-1 rounded hover:bg-red-50">
                            <Trash2 size={13} className="text-red-400" />
                          </button>
                        </div>
                      );
                    })}
                    {/* Modal adicionar vídeo — inline */}
                    {modalVideo && (
                      <div className="mt-3 p-3 rounded-xl border space-y-2" style={{ background: 'var(--page-bg)', borderColor: 'var(--border)' }}>
                        <input value={formVideo.url} onChange={e => setFormVideo(f => ({ ...f, url: e.target.value }))}
                          placeholder="URL do YouTube (ex: https://youtube.com/watch?v=...)"
                          className="w-full px-3 py-2 rounded-lg text-xs focus:outline-none"
                          style={{ background: 'var(--card-bg)', border: '1px solid var(--border)', color: 'var(--text)' }} />
                        <input value={formVideo.titulo} onChange={e => setFormVideo(f => ({ ...f, titulo: e.target.value }))}
                          placeholder="Título do vídeo"
                          className="w-full px-3 py-2 rounded-lg text-xs focus:outline-none"
                          style={{ background: 'var(--card-bg)', border: '1px solid var(--border)', color: 'var(--text)' }} />
                        <div className="flex gap-2">
                          <button onClick={() => adicionarVideo(m.id)} disabled={salvando}
                            className="flex-1 py-1.5 rounded-lg text-xs font-bold text-white disabled:opacity-50"
                            style={{ background: 'var(--primary)' }}>
                            Salvar
                          </button>
                          <button onClick={() => { setModalVideo(false); setFormVideo({ url: '', titulo: '' }); }}
                            className="px-3 py-1.5 rounded-lg text-xs" style={{ color: 'var(--text-muted)' }}>
                            Cancelar
                          </button>
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Eventos */}
                  <div>
                    <div className="flex items-center justify-between mb-3">
                      <p className="font-bold text-sm flex items-center gap-2" style={{ color: 'var(--text)' }}>
                        <Calendar size={15} style={{ color: 'var(--primary)' }} /> Eventos
                      </p>
                      <button onClick={() => setModalEvento(true)}
                        className="flex items-center gap-1 text-xs font-bold px-2.5 py-1 rounded-lg transition hover:opacity-90 text-white"
                        style={{ background: 'var(--primary)' }}>
                        <Plus size={12} /> Adicionar
                      </button>
                    </div>
                    {m.eventos.length === 0 ? (
                      <p className="text-xs text-center py-4" style={{ color: 'var(--text-muted)' }}>Nenhum evento cadastrado ainda.</p>
                    ) : m.eventos.map(ev => (
                      <div key={ev.id} className="flex items-start gap-3 py-2 border-b last:border-0 group"
                        style={{ borderColor: 'var(--border-light)' }}>
                        <div className="w-8 h-8 rounded-lg flex items-center justify-center shrink-0"
                          style={{ background: 'var(--primary-light)' }}>
                          <Calendar size={14} style={{ color: 'var(--primary)' }} />
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-xs font-medium" style={{ color: 'var(--text)' }}>{ev.titulo}</p>
                          <p className="text-[10px]" style={{ color: 'var(--text-muted)' }}>
                            {fmtData(ev.data)}{ev.local ? ` · ${ev.local}` : ''}
                          </p>
                        </div>
                        <button onClick={() => removerEvento(m.id, ev.id)}
                          className="opacity-0 group-hover:opacity-100 transition p-1 rounded hover:bg-red-50">
                          <Trash2 size={13} className="text-red-400" />
                        </button>
                      </div>
                    ))}
                    {modalEvento && (
                      <div className="mt-3 p-3 rounded-xl border space-y-2" style={{ background: 'var(--page-bg)', borderColor: 'var(--border)' }}>
                        <input value={formEvento.titulo} onChange={e => setFormEvento(f => ({ ...f, titulo: e.target.value }))}
                          placeholder="Nome do evento"
                          className="w-full px-3 py-2 rounded-lg text-xs focus:outline-none"
                          style={{ background: 'var(--card-bg)', border: '1px solid var(--border)', color: 'var(--text)' }} />
                        <input type="datetime-local" value={formEvento.data} onChange={e => setFormEvento(f => ({ ...f, data: e.target.value }))}
                          className="w-full px-3 py-2 rounded-lg text-xs focus:outline-none"
                          style={{ background: 'var(--card-bg)', border: '1px solid var(--border)', color: 'var(--text)' }} />
                        <input value={formEvento.local} onChange={e => setFormEvento(f => ({ ...f, local: e.target.value }))}
                          placeholder="Local (opcional)"
                          className="w-full px-3 py-2 rounded-lg text-xs focus:outline-none"
                          style={{ background: 'var(--card-bg)', border: '1px solid var(--border)', color: 'var(--text)' }} />
                        <div className="flex gap-2">
                          <button onClick={() => adicionarEvento(m.id)} disabled={salvando}
                            className="flex-1 py-1.5 rounded-lg text-xs font-bold text-white disabled:opacity-50"
                            style={{ background: 'var(--primary)' }}>
                            Salvar
                          </button>
                          <button onClick={() => { setModalEvento(false); setFormEvento({ titulo: '', data: '', local: '' }); }}
                            className="px-3 py-1.5 rounded-lg text-xs" style={{ color: 'var(--text-muted)' }}>
                            Cancelar
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Modal cadastro de ministério */}
      {modalCadastro && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4" style={{ background: 'rgba(0,0,0,0.5)' }}>
          <div className="w-full max-w-md rounded-2xl shadow-2xl p-6 space-y-4" style={{ background: 'var(--card-bg)' }}>
            <div className="flex items-center justify-between">
              <h2 className="font-bold text-lg" style={{ color: 'var(--text)' }}>Cadastrar Ministério</h2>
              <button onClick={() => setModalCadastro(false)}><X size={20} style={{ color: 'var(--text-muted)' }} /></button>
            </div>
            {[
              { key: 'nome', label: 'Nome do ministério *', placeholder: 'Ex: Ministério Adonai' },
              { key: 'paroquia', label: 'Paróquia *', placeholder: 'Ex: Paróquia São José' },
              { key: 'cidade', label: 'Cidade', placeholder: 'Ex: São Paulo' },
              { key: 'estado', label: 'Estado', placeholder: 'Ex: SP' },
            ].map(({ key, label, placeholder }) => (
              <div key={key}>
                <label className="text-xs font-semibold mb-1 block" style={{ color: 'var(--text-secondary)' }}>{label}</label>
                <input value={(form as any)[key]} onChange={e => setForm(f => ({ ...f, [key]: e.target.value }))}
                  placeholder={placeholder}
                  className="w-full px-3 py-2.5 rounded-lg text-sm focus:outline-none focus:ring-2"
                  style={{ background: 'var(--page-bg)', border: '1.5px solid var(--border)', color: 'var(--text)' }} />
              </div>
            ))}
            <div>
              <label className="text-xs font-semibold mb-1 block" style={{ color: 'var(--text-secondary)' }}>Descrição</label>
              <textarea value={form.descricao} onChange={e => setForm(f => ({ ...f, descricao: e.target.value }))}
                placeholder="Conte um pouco sobre seu ministério..."
                rows={3}
                className="w-full px-3 py-2.5 rounded-lg text-sm focus:outline-none resize-none"
                style={{ background: 'var(--page-bg)', border: '1.5px solid var(--border)', color: 'var(--text)' }} />
            </div>
            <button onClick={cadastrar} disabled={salvando || !form.nome || !form.paroquia}
              className="w-full py-2.5 rounded-xl text-sm font-bold text-white disabled:opacity-50 transition hover:opacity-90"
              style={{ background: 'var(--primary)' }}>
              {salvando ? 'Salvando...' : 'Cadastrar'}
            </button>
          </div>
        </div>
      )}

      {/* Modal player YouTube */}
      {videoEmbed && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4" style={{ background: 'rgba(0,0,0,0.8)' }}
          onClick={() => setVideoEmbed(null)}>
          <div className="w-full max-w-2xl" onClick={e => e.stopPropagation()}>
            <div className="flex justify-end mb-2">
              <button onClick={() => setVideoEmbed(null)} className="text-white opacity-70 hover:opacity-100">
                <X size={24} />
              </button>
            </div>
            <div className="relative" style={{ paddingBottom: '56.25%' }}>
              <iframe src={videoEmbed} className="absolute inset-0 w-full h-full rounded-xl"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen />
            </div>
          </div>
        </div>
      )}
    </AppLayout>
  );
}
