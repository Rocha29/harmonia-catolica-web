'use client';

import { useState } from 'react';
import { X, BookOpen, Music } from 'lucide-react';
import Link from 'next/link';

export type LiturgiaData = {
  data: string;
  liturgia: string;
  cor: string;
  primeiraLeitura: { referencia: string; titulo: string; texto: string };
  salmo: { referencia: string; refrao: string; texto: string };
  segundaLeitura: string;
  evangelho: { referencia: string; titulo: string; texto: string };
};

const COR_DOT: Record<string, string> = {
  Branco:   '#D1D5DB',
  Verde:    '#16A34A',
  Roxo:     '#7C3AED',
  Vermelho: '#DC2626',
  Rosa:     '#EC4899',
};

type Tab = 'leitura1' | 'salmo' | 'leitura2' | 'evangelho';

interface Props {
  dados: LiturgiaData;
  onClose: () => void;
}

export default function LiturgiaModal({ dados, onClose }: Props) {
  const temSegundaLeitura = dados.segundaLeitura && !dados.segundaLeitura.toLowerCase().includes('não há');
  const [tab, setTab] = useState<Tab>('leitura1');
  const dotColor = COR_DOT[dados.cor] ?? 'var(--primary)';

  const tabs: { id: Tab; label: string }[] = [
    { id: 'leitura1', label: '1ª Leitura' },
    { id: 'salmo',    label: 'Salmo' },
    ...(temSegundaLeitura ? [{ id: 'leitura2' as Tab, label: '2ª Leitura' }] : []),
    { id: 'evangelho', label: 'Evangelho' },
  ];

  return (
    <div className="fixed inset-0 z-[70] flex items-center justify-center p-4"
      style={{ background: 'rgba(0,0,0,0.6)', backdropFilter: 'blur(4px)' }}
      onClick={e => e.target === e.currentTarget && onClose()}>

      <div className="w-full max-w-2xl max-h-[90vh] flex flex-col rounded-2xl overflow-hidden shadow-2xl"
        style={{ background: 'var(--card-bg)', border: '1px solid var(--border)' }}>

        {/* Header */}
        <div className="px-6 py-4 border-b shrink-0"
          style={{ background: 'var(--page-bg)', borderColor: 'var(--border)' }}>
          <div className="flex items-start justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl flex items-center justify-center shrink-0"
                style={{ background: 'var(--primary-light)' }}>
                <BookOpen size={18} style={{ color: 'var(--primary)' }} />
              </div>
              <div>
                <h2 className="font-black text-base leading-tight" style={{ color: 'var(--text)' }}>
                  Leituras do Dia
                </h2>
                <div className="flex items-center gap-2 mt-0.5">
                  <span className="w-2 h-2 rounded-full inline-block shrink-0" style={{ background: dotColor }} />
                  <p className="text-xs font-medium" style={{ color: 'var(--text-muted)' }}>
                    {dados.cor} · {dados.liturgia}
                  </p>
                </div>
              </div>
            </div>
            <button onClick={onClose}
              className="p-1.5 rounded-lg transition hover:opacity-70 shrink-0"
              style={{ color: 'var(--text-muted)' }}>
              <X size={18} />
            </button>
          </div>

          {/* Tabs */}
          <div className="flex gap-1 mt-4">
            {tabs.map(t => (
              <button key={t.id} onClick={() => setTab(t.id)}
                className="px-3 py-1.5 rounded-lg text-xs font-bold transition"
                style={{
                  background: tab === t.id ? 'var(--primary)' : 'transparent',
                  color: tab === t.id ? '#fff' : 'var(--text-muted)',
                }}>
                {t.label}
              </button>
            ))}
          </div>
        </div>

        {/* Conteúdo scrollável */}
        <div className="flex-1 overflow-y-auto px-6 py-5">
          {tab === 'leitura1' && (
            <LeituraTexto
              referencia={dados.primeiraLeitura.referencia}
              titulo={dados.primeiraLeitura.titulo}
              texto={dados.primeiraLeitura.texto}
            />
          )}

          {tab === 'salmo' && (
            <div className="space-y-4">
              <div>
                <span className="text-xs font-black uppercase tracking-widest" style={{ color: 'var(--primary)' }}>
                  {dados.salmo.referencia}
                </span>
                <div className="mt-3 px-4 py-3 rounded-xl border-l-4"
                  style={{ background: 'var(--primary-light)', borderColor: 'var(--primary)' }}>
                  <p className="text-sm font-bold italic" style={{ color: 'var(--primary)' }}>
                    Refrão: {dados.salmo.refrao}
                  </p>
                </div>
              </div>
              <div className="text-sm leading-relaxed whitespace-pre-wrap" style={{ color: 'var(--text)' }}>
                {dados.salmo.texto}
              </div>
            </div>
          )}

          {tab === 'leitura2' && temSegundaLeitura && (
            <div className="text-sm leading-relaxed" style={{ color: 'var(--text)' }}>
              {dados.segundaLeitura}
            </div>
          )}

          {tab === 'evangelho' && (
            <LeituraTexto
              referencia={dados.evangelho.referencia}
              titulo={dados.evangelho.titulo}
              texto={dados.evangelho.texto}
              destaque
            />
          )}
        </div>

        {/* Footer CTA */}
        <div className="px-6 py-4 border-t shrink-0"
          style={{ borderColor: 'var(--border)', background: 'var(--page-bg)' }}>
          <Link href="/biblioteca" onClick={onClose}
            className="flex items-center justify-center gap-2 w-full py-3 rounded-xl text-sm font-black text-white transition hover:opacity-90"
            style={{ background: 'var(--primary)' }}>
            <Music size={16} /> Escolher Músicas para este Evangelho
          </Link>
          <p className="text-center text-[10px] mt-2 font-medium" style={{ color: 'var(--text-muted)' }}>
            Evangelho: {dados.evangelho.referencia}
          </p>
        </div>
      </div>
    </div>
  );
}

function LeituraTexto({
  referencia, titulo, texto, destaque = false,
}: {
  referencia: string; titulo: string; texto: string; destaque?: boolean;
}) {
  return (
    <div className="space-y-3">
      <div>
        <span className="text-xs font-black uppercase tracking-widest"
          style={{ color: destaque ? '#DC2626' : 'var(--primary)' }}>
          {referencia}
        </span>
        {titulo && (
          <p className="text-xs mt-0.5 font-medium" style={{ color: 'var(--text-muted)' }}>{titulo}</p>
        )}
      </div>
      <p className="text-sm leading-relaxed" style={{ color: 'var(--text)' }}>{texto}</p>
    </div>
  );
}
