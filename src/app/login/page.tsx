'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState('rocha29@test.local');
  const [senha, setSenha] = useState('@123456@');
  const [carregando, setCarregando] = useState(false);
  const [erro, setErro] = useState('');

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault();
    setCarregando(true);
    setErro('');
    try {
      const res = await fetch('http://localhost:3001/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, senha }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.erro || 'Erro ao fazer login');
      localStorage.setItem('token', data.token);
      router.push('/dashboard');
    } catch (err: any) {
      setErro(err.message);
    } finally {
      setCarregando(false);
    }
  }

  return (
    <div className="min-h-screen flex" style={{ background: 'var(--page-bg)' }}>
      {/* Painel esquerdo — identidade visual */}
      <div className="hidden lg:flex w-1/2 flex-col justify-between p-12"
        style={{ background: 'linear-gradient(160deg, var(--primary) 0%, #0a2d6e 100%)' }}>
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl flex items-center justify-center text-lg font-bold text-white"
            style={{ background: 'rgba(255,255,255,0.2)' }}>♪</div>
          <div>
            <p className="text-white font-bold text-lg leading-none">Harmonia</p>
            <p className="text-sm leading-none" style={{ color: 'var(--accent)' }}>Católica</p>
          </div>
        </div>
        <div>
          <p className="text-4xl font-bold text-white leading-tight mb-4">
            Música litúrgica<br />para comunidades<br />católicas
          </p>
          <p className="text-blue-200 text-lg">
            Calendário, cifras, setlists e muito mais<br />em um só lugar.
          </p>
        </div>
        <div className="flex gap-6">
          {[['🎵', 'Biblioteca de cantos'], ['📅', 'Calendário litúrgico'], ['📋', 'Editor de setlist']].map(([icon, label]) => (
            <div key={label as string} className="flex items-center gap-2">
              <span>{icon}</span>
              <span className="text-sm text-blue-200">{label}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Painel direito — formulário */}
      <div className="flex-1 flex items-center justify-center p-8">
        <div className="w-full max-w-sm">
          <div className="lg:hidden flex items-center gap-2 mb-8">
            <div className="w-8 h-8 rounded-lg flex items-center justify-center text-white font-bold"
              style={{ background: 'var(--primary)' }}>♪</div>
            <div>
              <p className="font-bold leading-none" style={{ color: 'var(--text)' }}>Harmonia Católica</p>
            </div>
          </div>

          <h2 className="text-2xl font-bold mb-1" style={{ color: 'var(--text)' }}>Bem-vindo de volta</h2>
          <p className="text-sm mb-8" style={{ color: 'var(--text-muted)' }}>Entre na sua conta para continuar</p>

          {erro && (
            <div className="mb-4 px-4 py-3 rounded-xl text-sm" style={{ background: '#FEF2F2', color: 'var(--danger)', border: '1px solid #FECACA' }}>
              {erro}
            </div>
          )}

          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label className="block text-sm font-medium mb-1.5" style={{ color: 'var(--text-secondary)' }}>Email</label>
              <input type="email" value={email} onChange={e => setEmail(e.target.value)} required
                className="w-full px-4 py-2.5 rounded-xl text-sm focus:outline-none focus:ring-2"
                style={{ background: 'var(--card-bg)', border: '1.5px solid var(--border)', color: 'var(--text)' }}
                placeholder="seu@email.com" />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1.5" style={{ color: 'var(--text-secondary)' }}>Senha</label>
              <input type="password" value={senha} onChange={e => setSenha(e.target.value)} required
                className="w-full px-4 py-2.5 rounded-xl text-sm focus:outline-none focus:ring-2"
                style={{ background: 'var(--card-bg)', border: '1.5px solid var(--border)', color: 'var(--text)' }}
                placeholder="••••••••" />
            </div>
            <button type="submit" disabled={carregando}
              className="w-full py-2.5 rounded-xl text-sm font-semibold text-white transition hover:opacity-90 disabled:opacity-50 mt-2"
              style={{ background: 'var(--primary)' }}>
              {carregando ? 'Entrando...' : 'Entrar →'}
            </button>
          </form>

          <p className="text-center text-sm mt-6" style={{ color: 'var(--text-muted)' }}>
            Não tem conta?{' '}
            <Link href="/cadastro" className="font-semibold hover:underline" style={{ color: 'var(--primary)' }}>
              Cadastre-se grátis
            </Link>
          </p>
          <p className="text-center text-xs mt-4" style={{ color: 'var(--text-muted)' }}>
            Teste: rocha29@test.local / @123456@
          </p>
        </div>
      </div>
    </div>
  );
}
