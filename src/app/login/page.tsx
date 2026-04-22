'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState('rocha29@test.local');
  const [senha, setSenha] = useState('@123456@');
  const [carregando, setCarregando] = useState(false);
  const [erro, setErro] = useState('');
  const [sucesso, setSucesso] = useState('');
  const [usuario, setUsuario] = useState<any>(null);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setCarregando(true);
    setErro('');
    setSucesso('');

    try {
      const res = await fetch('http://localhost:3001/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, senha }),
      });

      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.erro || 'Erro ao fazer login');
      }

      const data = await res.json();
      localStorage.setItem('token', data.token);
      setUsuario(data.usuario);
      setSucesso(`✅ Bem-vindo, ${data.usuario.nome}!`);
      
      setTimeout(() => {
        router.push('/dashboard');
      }, 2000);
    } catch (err: any) {
      setErro(err.message);
    } finally {
      setCarregando(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-500 to-purple-600">
      <div className="bg-white rounded-2xl shadow-2xl p-8 w-full max-w-md">
        <h1 className="text-3xl font-bold text-center mb-2 text-gray-800">
          🎵 Harmonia Católica
        </h1>
        <p className="text-center text-gray-600 mb-8">Portal de Músicas Litúrgicas</p>

        {sucesso && (
          <div className="mb-4 p-4 bg-green-100 border border-green-400 text-green-700 rounded-lg">
            {sucesso}
          </div>
        )}

        {erro && (
          <div className="mb-4 p-4 bg-red-100 border border-red-400 text-red-700 rounded-lg">
            {erro}
          </div>
        )}

        {!usuario ? (
          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Email
              </label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="seu@email.com"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Senha
              </label>
              <input
                type="password"
                value={senha}
                onChange={(e) => setSenha(e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="sua senha"
              />
            </div>

            <button
              type="submit"
              disabled={carregando}
              className="w-full bg-blue-600 hover:bg-blue-700 disabled:bg-gray-400 text-white font-bold py-2 px-4 rounded-lg transition"
            >
              {carregando ? '⏳ Carregando...' : '🔓 Entrar'}
            </button>

            <p className="text-xs text-gray-500 text-center mt-4">
              Usuário de teste pré-preenchido acima ☝️
            </p>
          </form>
        ) : (
          <div className="space-y-4">
            <div className="p-4 bg-blue-50 rounded-lg">
              <h2 className="text-lg font-bold text-gray-800 mb-2">
                👤 {usuario.nome}
              </h2>
              <p className="text-sm text-gray-600">Email: {usuario.email}</p>
              <p className="text-sm text-gray-600">Perfil: {usuario.perfilMissa}</p>
            </div>
            <button
              onClick={() => {
                localStorage.removeItem('token');
                setUsuario(null);
                setEmail('rocha29@test.local');
                setSenha('@123456@');
              }}
              className="w-full bg-gray-600 hover:bg-gray-700 text-white font-bold py-2 px-4 rounded-lg transition"
            >
              🚪 Sair
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
