'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';

type Etapa = 'dados' | 'perfil';

export default function CadastroPage() {
  const router = useRouter();
  const [etapa, setEtapa] = useState<Etapa>('dados');
  const [form, setForm] = useState({ nome: '', email: '', senha: '', confirmar: '', perfilMissa: '' });
  const [carregando, setCarregando] = useState(false);
  const [erro, setErro] = useState('');

  function set(campo: string, valor: string) { setForm(f => ({ ...f, [campo]: valor })); }

  async function submeter() {
    setErro('');
    if (form.senha !== form.confirmar) { setErro('As senhas não coincidem.'); return; }
    setCarregando(true);
    try {
      const res = await fetch('http://localhost:3001/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ nome: form.nome, email: form.email, senha: form.senha, perfilMissa: form.perfilMissa }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.erro || 'Erro ao cadastrar');
      localStorage.setItem('token', data.token);
      router.push('/dashboard');
    } catch (e: any) {
      setErro(e.message);
    } finally {
      setCarregando(false);
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center p-4" style={{ background: 'var(--page-bg)' }}>
      <div className="w-full max-w-md">
        {/* Logo */}
        <div className="flex items-center gap-2 justify-center mb-8">
          <div className="w-9 h-9 rounded-xl flex items-center justify-center text-white font-bold text-lg"
            style={{ background: 'var(--primary)' }}>♪</div>
          <div>
            <p className="font-bold leading-none" style={{ color: 'var(--text)' }}>Harmonia Católica</p>
            <p className="text-xs" style={{ color: 'var(--text-muted)' }}>Portal de Músicas Litúrgicas</p>
          </div>
        </div>

        <div className="rounded-2xl p-8 shadow-sm border" style={{ background: 'var(--card-bg)', borderColor: 'var(--border)' }}>
          <h2 className="text-xl font-bold mb-1" style={{ color: 'var(--text)' }}>
            {etapa === 'dados' ? 'Criar conta' : 'Seu perfil musical'}
          </h2>
          <p className="text-sm mb-6" style={{ color: 'var(--text-muted)' }}>
            {etapa === 'dados' ? 'Preencha seus dados para começar' : 'Como você prefere cantar na missa?'}
          </p>

          {/* Steps */}
          <div className="flex items-center gap-2 mb-6">
            {(['dados', 'perfil'] as Etapa[]).map((e, i) => (
              <div key={e} className="flex items-center gap-2 flex-1">
                <div className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold transition`}
                  style={{
                    background: etapa === e || (etapa === 'perfil' && i === 0) ? 'var(--primary)' : 'var(--border)',
                    color: etapa === e || (etapa === 'perfil' && i === 0) ? '#fff' : 'var(--text-muted)',
                  }}>
                  {i + 1}
                </div>
                <span className="text-xs font-medium" style={{ color: etapa === e ? 'var(--primary)' : 'var(--text-muted)' }}>
                  {e === 'dados' ? 'Dados' : 'Perfil'}
                </span>
                {i === 0 && <div className="flex-1 h-px mx-1" style={{ background: 'var(--border)' }} />}
              </div>
            ))}
          </div>

          {erro && (
            <div className="mb-4 px-4 py-3 rounded-xl text-sm" style={{ background: '#FEF2F2', color: 'var(--danger)', border: '1px solid #FECACA' }}>
              {erro}
            </div>
          )}

          {etapa === 'dados' && (
            <div className="space-y-4">
              {[
                { campo: 'nome', label: 'Nome completo', type: 'text', placeholder: 'Seu nome' },
                { campo: 'email', label: 'Email', type: 'email', placeholder: 'seu@email.com' },
                { campo: 'senha', label: 'Senha', type: 'password', placeholder: 'Mínimo 6 caracteres' },
                { campo: 'confirmar', label: 'Confirmar senha', type: 'password', placeholder: 'Repita a senha' },
              ].map(f => (
                <div key={f.campo}>
                  <label className="block text-sm font-medium mb-1.5" style={{ color: 'var(--text-secondary)' }}>{f.label}</label>
                  <input type={f.type} value={(form as any)[f.campo]} onChange={e => set(f.campo, e.target.value)}
                    placeholder={f.placeholder}
                    className="w-full px-4 py-2.5 rounded-xl text-sm focus:outline-none focus:ring-2"
                    style={{ background: 'var(--page-bg)', border: '1.5px solid var(--border)', color: 'var(--text)' }} />
                </div>
              ))}
              <button onClick={() => {
                if (!form.nome || !form.email || !form.senha) { setErro('Preencha todos os campos.'); return; }
                setErro(''); setEtapa('perfil');
              }} className="w-full py-2.5 rounded-xl text-sm font-semibold text-white transition hover:opacity-90"
                style={{ background: 'var(--primary)' }}>
                Próximo →
              </button>
            </div>
          )}

          {etapa === 'perfil' && (
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-3">
                {[
                  { v: 'solene', icon: '🕊️', titulo: 'Solene', desc: 'Gregoriano, clássico, instrumental' },
                  { v: 'carismatico', icon: '🔥', titulo: 'Carismático', desc: 'Louvores, animado, renovação' },
                ].map(op => (
                  <button key={op.v} onClick={() => set('perfilMissa', op.v)}
                    className="p-4 rounded-xl border-2 text-left transition"
                    style={{
                      borderColor: form.perfilMissa === op.v ? 'var(--primary)' : 'var(--border)',
                      background: form.perfilMissa === op.v ? 'var(--primary-light)' : 'transparent',
                    }}>
                    <div className="text-2xl mb-2">{op.icon}</div>
                    <div className="font-semibold text-sm" style={{ color: 'var(--text)' }}>{op.titulo}</div>
                    <div className="text-xs mt-0.5" style={{ color: 'var(--text-muted)' }}>{op.desc}</div>
                  </button>
                ))}
              </div>
              <div className="flex gap-3">
                <button onClick={() => setEtapa('dados')}
                  className="flex-1 py-2.5 rounded-xl text-sm font-medium transition"
                  style={{ border: '1.5px solid var(--border)', color: 'var(--text-muted)' }}>
                  ← Voltar
                </button>
                <button onClick={submeter} disabled={!form.perfilMissa || carregando}
                  className="flex-1 py-2.5 rounded-xl text-sm font-semibold text-white transition hover:opacity-90 disabled:opacity-40"
                  style={{ background: 'var(--primary)' }}>
                  {carregando ? 'Criando...' : '✓ Criar conta'}
                </button>
              </div>
            </div>
          )}

          <p className="text-center text-sm mt-6" style={{ color: 'var(--text-muted)' }}>
            Já tem conta?{' '}
            <Link href="/login" className="font-semibold hover:underline" style={{ color: 'var(--primary)' }}>
              Entrar
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
