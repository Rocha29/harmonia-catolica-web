'use client';

import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';

type Canto = { id: string; titulo: string; compositor: string; estilo: string; tom: string; duracao: number; momentoMissa: string; letra?: string };
type SetlistCanto = { cantoId: string; ordem: number; tom: string; canto: Canto };
type Setlist = { id: string; titulo: string; data: string; estilo: string; duracao: number; cantos: SetlistCanto[]; usuario: { nome: string } };

const MOMENTOS: Record<string, { icon: string; label: string }> = {
  entrada:    { icon: '🚶', label: 'Entrada' },
  gloria:     { icon: '✨', label: 'Glória' },
  salmo:      { icon: '📖', label: 'Salmo Responsorial' },
  aleluia:    { icon: '🙌', label: 'Aleluia' },
  ofertorio:  { icon: '🕊️', label: 'Ofertório' },
  sanctus:    { icon: '🔔', label: 'Santo' },
  comunhao:   { icon: '🍞', label: 'Comunhão' },
  acao_gracas:{ icon: '🙏', label: 'Ação de Graças' },
  saida:      { icon: '🎉', label: 'Saída' },
};

export default function SetlistPublicaPage() {
  const { linkPublico } = useParams<{ linkPublico: string }>();
  const [setlist, setSetlist] = useState<Setlist | null>(null);
  const [carregando, setCarregando] = useState(true);
  const [cantosExpandidos, setCantosExpandidos] = useState<string[]>([]);
  const [copiado, setCopiado] = useState(false);

  useEffect(() => {
    fetch(`http://localhost:3001/api/setlists/publica/${linkPublico}`)
      .then(r => r.json())
      .then(d => { if (d.success) setSetlist(d.dados); })
      .catch(() => {})
      .finally(() => setCarregando(false));
  }, [linkPublico]);

  function toggleCanto(cantoId: string) {
    setCantosExpandidos(prev =>
      prev.includes(cantoId) ? prev.filter(id => id !== cantoId) : [...prev, cantoId]
    );
  }

  function copiarLink() {
    navigator.clipboard.writeText(window.location.href);
    setCopiado(true);
    setTimeout(() => setCopiado(false), 2000);
  }

  function compartilharWhatsApp() {
    window.open(`https://wa.me/?text=${encodeURIComponent(`Confira esta Setlist: ${window.location.href}`)}`);
  }

  const fmtData = (iso: string) => new Date(iso).toLocaleDateString('pt-BR', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
  const fmtMin = (s: number) => s > 0 ? `${Math.floor(s / 60)} min` : null;

  // Agrupar cantos por momento
  const porMomento: Record<string, SetlistCanto[]> = {};
  setlist?.cantos.forEach(sc => {
    const m = sc.canto.momentoMissa || 'outros';
    if (!porMomento[m]) porMomento[m] = [];
    porMomento[m].push(sc);
  });

  return (
    <div className="min-h-screen" style={{ background: 'var(--page-bg)', fontFamily: 'inherit' }}>
      {/* Header */}
      <header className="border-b px-6 py-4 flex items-center justify-between sticky top-0 z-10"
        style={{ background: 'var(--card-bg)', borderColor: 'var(--border)' }}>
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg flex items-center justify-center text-white font-bold text-sm"
            style={{ background: 'var(--primary)' }}>♪</div>
          <div>
            <p className="font-bold text-sm leading-none" style={{ color: 'var(--text)' }}>Harmonia Católica</p>
            <p className="text-xs leading-none mt-0.5" style={{ color: 'var(--text-muted)' }}>Setlist compartilhada</p>
          </div>
        </div>
        <Link href="/login" className="text-sm font-medium px-4 py-1.5 rounded-lg transition hover:opacity-90 text-white"
          style={{ background: 'var(--primary)' }}>
          Criar minha conta →
        </Link>
      </header>

      <div className="max-w-2xl mx-auto px-4 py-8">
        {carregando ? (
          <div className="text-center py-20" style={{ color: 'var(--text-muted)' }}>⏳ Carregando...</div>
        ) : !setlist ? (
          <div className="text-center py-20">
            <p className="text-4xl mb-3">😕</p>
            <p className="font-semibold" style={{ color: 'var(--text)' }}>Setlist não encontrada</p>
            <p className="text-sm mt-1" style={{ color: 'var(--text-muted)' }}>Este link pode ter expirado ou sido removido.</p>
            <Link href="/" className="inline-block mt-4 text-sm font-medium" style={{ color: 'var(--primary)' }}>
              → Acessar o portal
            </Link>
          </div>
        ) : (
          <>
            {/* Info da setlist */}
            <div className="rounded-2xl overflow-hidden mb-6 shadow-sm border" style={{ borderColor: 'var(--border)' }}>
              <div className="px-6 py-5" style={{ background: 'linear-gradient(135deg, var(--primary), #0a2d6e)' }}>
                <p className="text-blue-200 text-sm mb-1">Setlist compartilhada por {setlist.usuario.nome}</p>
                <h1 className="text-2xl font-bold text-white">{setlist.titulo}</h1>
                <div className="flex items-center gap-3 mt-2">
                  <span className="text-sm text-blue-200 capitalize">{fmtData(setlist.data)}</span>
                  <span className="text-xs px-2 py-0.5 rounded-full font-medium"
                    style={{ background: 'rgba(255,255,255,0.15)', color: '#fff' }}>
                    {setlist.estilo === 'solene' ? '🕊️ Solene' : '🔥 Carismático'}
                  </span>
                  {fmtMin(setlist.duracao) && (
                    <span className="text-sm text-blue-200">⏱ {fmtMin(setlist.duracao)}</span>
                  )}
                </div>
              </div>
              <div className="px-6 py-4 flex items-center gap-3" style={{ background: 'var(--card-bg)' }}>
                <span className="text-sm" style={{ color: 'var(--text-muted)' }}>
                  {setlist.cantos.length} canto{setlist.cantos.length !== 1 ? 's' : ''}
                </span>
                <div className="flex-1" />
                <button onClick={copiarLink}
                  className="px-4 py-1.5 rounded-lg text-sm font-medium transition"
                  style={{ border: '1.5px solid var(--border)', color: copiado ? 'var(--primary)' : 'var(--text-secondary)' }}>
                  {copiado ? '✅ Link copiado!' : '🔗 Copiar link'}
                </button>
                <button onClick={compartilharWhatsApp}
                  className="px-4 py-1.5 rounded-lg text-sm font-medium text-white transition hover:opacity-90"
                  style={{ background: '#25D366' }}>
                  📱 WhatsApp
                </button>
              </div>
            </div>

            {/* Cantos por momento */}
            <div className="space-y-3">
              {Object.entries(MOMENTOS).map(([key, m]) => {
                const cantosDoMomento = porMomento[key] || [];
                if (cantosDoMomento.length === 0) return null;
                return (
                  <div key={key} className="rounded-xl border overflow-hidden"
                    style={{ background: 'var(--card-bg)', borderColor: 'var(--border)' }}>
                    <div className="flex items-center gap-3 px-4 py-3 border-b" style={{ borderColor: 'var(--border-light)', background: 'var(--page-bg)' }}>
                      <span>{m.icon}</span>
                      <span className="font-semibold text-sm" style={{ color: 'var(--text)' }}>{m.label}</span>
                      <span className="ml-auto text-xs px-2 py-0.5 rounded-full"
                        style={{ background: 'var(--primary-light)', color: 'var(--primary)' }}>
                        {cantosDoMomento.length} canto{cantosDoMomento.length > 1 ? 's' : ''}
                      </span>
                    </div>
                    {cantosDoMomento.map(sc => (
                      <div key={sc.cantoId}>
                        <button onClick={() => sc.canto.letra && toggleCanto(sc.cantoId)}
                          className="w-full flex items-center gap-3 px-4 py-3.5 text-left transition hover:bg-gray-50 border-b last:border-0"
                          style={{ borderColor: 'var(--border-light)', cursor: sc.canto.letra ? 'pointer' : 'default' }}>
                          <div className="w-8 h-8 rounded-lg flex items-center justify-center shrink-0"
                            style={{ background: sc.canto.estilo === 'solene' ? 'var(--solene-bg)' : 'var(--carismatico-bg)' }}>
                            🎵
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className="font-medium text-sm" style={{ color: 'var(--text)' }}>{sc.canto.titulo}</p>
                            <p className="text-xs" style={{ color: 'var(--text-muted)' }}>
                              {sc.canto.compositor} {sc.tom ? `· Tom ${sc.tom}` : ''}
                            </p>
                          </div>
                          {sc.canto.letra && (
                            <span className="text-xs" style={{ color: 'var(--text-muted)' }}>
                              {cantosExpandidos.includes(sc.cantoId) ? '▲ ocultar' : '▼ ver letra'}
                            </span>
                          )}
                        </button>
                        {cantosExpandidos.includes(sc.cantoId) && sc.canto.letra && (
                          <div className="px-6 py-4 border-b" style={{ borderColor: 'var(--border-light)', background: 'var(--page-bg)' }}>
                            <pre className="text-sm leading-loose whitespace-pre-wrap font-sans"
                              style={{ color: 'var(--text-secondary)' }}>
                              {sc.canto.letra}
                            </pre>
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                );
              })}

              {/* Cantos sem momento classificado */}
              {porMomento['outros'] && (
                <div className="rounded-xl border overflow-hidden" style={{ background: 'var(--card-bg)', borderColor: 'var(--border)' }}>
                  <div className="flex items-center gap-3 px-4 py-3 border-b" style={{ borderColor: 'var(--border-light)', background: 'var(--page-bg)' }}>
                    <span>🎵</span>
                    <span className="font-semibold text-sm" style={{ color: 'var(--text)' }}>Outros cantos</span>
                  </div>
                  {porMomento['outros'].map(sc => (
                    <div key={sc.cantoId} className="flex items-center gap-3 px-4 py-3.5 border-b last:border-0"
                      style={{ borderColor: 'var(--border-light)' }}>
                      <div className="flex-1">
                        <p className="font-medium text-sm" style={{ color: 'var(--text)' }}>{sc.canto.titulo}</p>
                        <p className="text-xs" style={{ color: 'var(--text-muted)' }}>{sc.canto.compositor}</p>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* CTA para cadastro */}
            <div className="mt-8 rounded-2xl p-6 text-center border"
              style={{ background: 'var(--primary-light)', borderColor: 'var(--primary)' }}>
              <p className="font-bold mb-1" style={{ color: 'var(--primary)' }}>Crie setlists para a sua comunidade</p>
              <p className="text-sm mb-4" style={{ color: 'var(--text-secondary)' }}>
                Acesse o calendário litúrgico, biblioteca de cantos e gerencie setlists completas.
              </p>
              <Link href="/cadastro"
                className="inline-block px-6 py-2.5 rounded-xl text-sm font-semibold text-white transition hover:opacity-90"
                style={{ background: 'var(--primary)' }}>
                Criar conta grátis →
              </Link>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
