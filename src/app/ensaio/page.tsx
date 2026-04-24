'use client';

import { useEffect, useState, useCallback } from 'react';
import { Play, BookMarked, ThumbsDown, CheckCircle2, Star, Share2, RotateCcw } from 'lucide-react';
import AppLayout from '@/components/AppLayout';
import { apiFetch } from '@/lib/api';
import { useToast } from '@/components/Toast';

interface Canto {
  id: string;
  titulo: string;
  compositor: string;
  estilo: string;
  momentoMissa: string;
  tom: string;
  status: string;
  ultimaVez: string | null;
  letra: string;
  linkVideo?: string;
}

const STATUS_LABELS: Record<string, string> = {
  geladeira: 'Reaquecer',
  nova:      'Aprender',
  estudando: 'Estudando',
};

const STATUS_CORES: Record<string, string> = {
  geladeira: 'var(--primary)',
  nova:      '#7C3AED',
  estudando: '#D97706',
};

export default function EnsaioPage() {
  const { toast: showToast } = useToast();
  const [deck, setDeck]   = useState<Canto[]>([]);
  const [idx, setIdx]     = useState(0);
  const [loading, setLoading] = useState(true);
  const [atualizando, setAtualizando] = useState(false);

  const carregarDeck = useCallback(async () => {
    setLoading(true);
    try {
      const res  = await apiFetch('/api/cantos/deck');
      const data = await res.json();
      setDeck(data.dados ?? []);
      setIdx(0);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { carregarDeck(); }, [carregarDeck]);

  const current = deck[idx % Math.max(deck.length, 1)];

  const atualizarStatus = async (novoStatus: string, label: string) => {
    if (!current || atualizando) return;
    setAtualizando(true);
    try {
      await apiFetch(`/api/cantos/${current.id}/status`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: novoStatus }),
      });
      showToast(`Marcado: ${label}`, 'success');
      // Remove do deck local e avança
      const novoDeck = deck.filter((_, i) => i !== idx % deck.length);
      setDeck(novoDeck);
      setIdx(prev => novoDeck.length > 0 ? prev % novoDeck.length : 0);
    } catch {
      showToast('Erro ao atualizar status', 'error');
    } finally {
      setAtualizando(false);
    }
  };

  const ignorar = () => {
    if (deck.length === 0) return;
    setIdx(prev => (prev + 1) % deck.length);
    showToast('Pulado — voltará depois', 'success');
  };

  return (
    <AppLayout>
      <div className="max-w-2xl mx-auto px-4 py-8 space-y-8">
        {/* Título */}
        <div className="text-center">
          <h2 className="text-2xl font-black tracking-tight" style={{ color: 'var(--text)' }}>
            Deck de Expansão
          </h2>
          <p className="text-sm mt-1" style={{ color: 'var(--text-muted)' }}>
            Descubra novas músicas e saia da zona de conforto.
          </p>
        </div>

        {loading ? (
          <div className="flex flex-col items-center py-24 gap-4">
            <div className="w-10 h-10 border-4 border-t-transparent rounded-full animate-spin"
              style={{ borderColor: 'var(--primary)', borderTopColor: 'transparent' }} />
            <p style={{ color: 'var(--text-muted)' }}>Carregando deck...</p>
          </div>
        ) : deck.length === 0 ? (
          <div className="flex flex-col items-center py-24 gap-4 text-center">
            <Star size={48} style={{ color: 'var(--accent)', opacity: 0.4 }} />
            <p className="font-bold text-lg" style={{ color: 'var(--text)' }}>Deck vazio!</p>
            <p className="text-sm" style={{ color: 'var(--text-muted)' }}>
              Todas as músicas já estão dominadas ou foram processadas.
            </p>
            <button onClick={carregarDeck}
              className="flex items-center gap-2 mt-2 px-5 py-2.5 rounded-xl text-sm font-bold text-white transition hover:opacity-90"
              style={{ background: 'var(--primary)' }}>
              <RotateCcw size={16} /> Recarregar deck
            </button>
          </div>
        ) : (
          <>
            {/* Progresso */}
            <div>
              <div className="flex justify-between text-xs mb-1.5" style={{ color: 'var(--text-muted)' }}>
                <span>{(idx % deck.length) + 1} de {deck.length} músicas</span>
                <span>{Math.round(((idx % deck.length) / deck.length) * 100)}%</span>
              </div>
              <div className="w-full h-1.5 rounded-full" style={{ background: 'var(--border)' }}>
                <div className="h-full rounded-full transition-all duration-500"
                  style={{ width: `${((idx % deck.length + 1) / deck.length) * 100}%`, background: 'var(--primary)' }} />
              </div>
            </div>

            {/* Flashcard */}
            <div className="rounded-3xl overflow-hidden shadow-2xl border" style={{ borderColor: 'var(--border-light)', background: 'var(--card-bg)' }}>
              {/* Header colorido */}
              <div className="h-24 px-6 py-5 flex items-center justify-between text-white"
                style={{ background: STATUS_CORES[current.status] ?? 'var(--primary)' }}>
                <div>
                  <span className="text-[10px] font-black uppercase px-2.5 py-1 rounded-full"
                    style={{ background: 'rgba(255,255,255,0.2)' }}>
                    {STATUS_LABELS[current.status] ?? current.status}
                  </span>
                  <p className="text-[10px] font-bold opacity-75 uppercase tracking-widest mt-1.5">
                    {current.momentoMissa}
                  </p>
                </div>
                <button className="p-2 rounded-full transition" style={{ background: 'rgba(255,255,255,0.15)' }}>
                  <Share2 size={15} />
                </button>
              </div>

              {/* Corpo */}
              <div className="px-8 py-10 flex flex-col items-center text-center gap-3">
                <h3 className="text-4xl font-black leading-tight" style={{ color: 'var(--text)' }}>
                  {current.titulo}
                </h3>
                <p className="text-lg font-medium" style={{ color: 'var(--text-muted)' }}>
                  {current.compositor}
                </p>
                <span className="mt-1 px-3 py-1 rounded-full text-xs font-black uppercase"
                  style={{ background: 'var(--primary-light)', color: 'var(--primary)' }}>
                  Tom: {current.tom}
                </span>

                <div className="flex gap-3 mt-5">
                  {current.linkVideo ? (
                    <a href={current.linkVideo} target="_blank" rel="noopener noreferrer"
                      className="flex items-center gap-2 px-6 py-3 rounded-full font-bold text-sm text-white transition hover:opacity-90 shadow-lg"
                      style={{ background: '#0F172A' }}>
                      <Play size={15} fill="currentColor" /> OUVIR TRECHO
                    </a>
                  ) : (
                    <button disabled
                      className="flex items-center gap-2 px-6 py-3 rounded-full font-bold text-sm opacity-40 cursor-not-allowed"
                      style={{ background: '#0F172A', color: 'white' }}>
                      <Play size={15} fill="currentColor" /> SEM ÁUDIO
                    </button>
                  )}
                  <button className="flex items-center gap-2 px-6 py-3 rounded-full font-bold text-sm transition"
                    style={{ background: 'var(--border)', color: 'var(--text)' }}>
                    <BookMarked size={15} /> VER CIFRA
                  </button>
                </div>
              </div>

              {/* Aviso de última vez */}
              {current.ultimaVez && (
                <div className="px-6 py-3 text-center text-[10px] font-bold uppercase tracking-wider"
                  style={{ background: 'rgba(27,79,155,0.08)', color: 'var(--primary)' }}>
                  Vocês não tocam essa música desde{' '}
                  {new Date(current.ultimaVez).toLocaleDateString('pt-BR', { day: 'numeric', month: 'long', year: 'numeric' })}
                </div>
              )}
            </div>

            {/* Botões de ação */}
            <div className="flex items-center justify-center gap-8">
              {/* Ignorar */}
              <button onClick={ignorar} disabled={atualizando}
                title="Ignorar por agora"
                className="w-16 h-16 rounded-full flex items-center justify-center shadow-xl transition-all hover:scale-110 disabled:opacity-50"
                style={{ background: 'var(--card-bg)', border: '1px solid var(--border)', color: 'var(--text-muted)' }}
                onMouseEnter={e => { e.currentTarget.style.background = '#FEF2F2'; e.currentTarget.style.color = '#EF4444'; }}
                onMouseLeave={e => { e.currentTarget.style.background = 'var(--card-bg)'; e.currentTarget.style.color = 'var(--text-muted)'; }}>
                <ThumbsDown size={26} />
              </button>

              {/* Já sabemos */}
              <button onClick={() => atualizarStatus('dominada', 'Já Dominamos!')} disabled={atualizando}
                title="Já sabemos essa!"
                className="w-16 h-16 rounded-full flex items-center justify-center shadow-xl transition-all hover:scale-110 disabled:opacity-50"
                style={{ background: 'var(--card-bg)', border: '1px solid var(--border)', color: 'var(--text-muted)' }}
                onMouseEnter={e => { e.currentTarget.style.background = '#F0FDF4'; e.currentTarget.style.color = '#16A34A'; }}
                onMouseLeave={e => { e.currentTarget.style.background = 'var(--card-bg)'; e.currentTarget.style.color = 'var(--text-muted)'; }}>
                <CheckCircle2 size={26} />
              </button>

              {/* Vamos Ensaiar! */}
              <button onClick={() => atualizarStatus('estudando', 'Vamos Ensaiar!')} disabled={atualizando}
                title="Vamos ensaiar essa!"
                className="w-20 h-20 rounded-full flex items-center justify-center shadow-2xl transition-all hover:scale-110 disabled:opacity-50 text-white"
                style={{ background: 'var(--primary)', boxShadow: '0 8px 32px rgba(27,79,155,0.35)' }}>
                <Star size={30} fill="currentColor" />
              </button>
            </div>

            <p className="text-center text-[10px] font-bold uppercase tracking-widest" style={{ color: 'var(--text-muted)' }}>
              Dica: músicas novas dão +50 pontos no Ranking
            </p>
          </>
        )}
      </div>
    </AppLayout>
  );
}
