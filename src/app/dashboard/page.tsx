'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';

export default function DashboardPage() {
  const router = useRouter();
  const [usuario, setUsuario] = useState<any>(null);
  const [carregando, setCarregando] = useState(true);

  useEffect(() => {
    const verificarAuth = async () => {
      const token = localStorage.getItem('token');
      if (!token) {
        router.push('/login');
        return;
      }

      try {
        const res = await fetch('http://localhost:3001/api/auth/me', {
          headers: { Authorization: `Bearer ${token}` },
        });

        if (res.ok) {
          const data = await res.json();
          setUsuario(data.usuario);
        } else {
          localStorage.removeItem('token');
          router.push('/login');
        }
      } catch (err) {
        router.push('/login');
      } finally {
        setCarregando(false);
      }
    };

    verificarAuth();
  }, [router]);

  if (carregando) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p className="text-xl">⏳ Carregando...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-500 to-purple-600 p-8">
      <div className="max-w-7xl mx-auto">
        <div className="bg-white rounded-2xl shadow-2xl p-8 mb-8">
          <div className="flex justify-between items-center">
            <div>
              <h1 className="text-4xl font-bold text-gray-800 mb-2">
                🎵 Harmonia Católica
              </h1>
              <p className="text-gray-600">Portal de Músicas Litúrgicas - Dashboard</p>
            </div>
            <button
              onClick={() => {
                localStorage.removeItem('token');
                router.push('/login');
              }}
              className="bg-red-600 hover:bg-red-700 text-white font-bold py-2 px-6 rounded-lg"
            >
              🚪 Sair
            </button>
          </div>
        </div>

        <div className="bg-white rounded-2xl shadow-2xl p-8">
          <h2 className="text-2xl font-bold text-gray-800 mb-6">👤 Seu Perfil</h2>

          <div className="grid grid-cols-2 gap-6">
            <div className="bg-blue-50 p-6 rounded-lg">
              <p className="text-sm text-gray-600 mb-1">Nome</p>
              <p className="text-lg font-bold text-gray-800">{usuario?.nome}</p>
            </div>

            <div className="bg-blue-50 p-6 rounded-lg">
              <p className="text-sm text-gray-600 mb-1">Email</p>
              <p className="text-lg font-bold text-gray-800">{usuario?.email}</p>
            </div>

            <div className="bg-purple-50 p-6 rounded-lg">
              <p className="text-sm text-gray-600 mb-1">Perfil de Missa</p>
              <p className="text-lg font-bold text-purple-700 capitalize">
                {usuario?.perfilMissa}
              </p>
            </div>

            <div className="bg-purple-50 p-6 rounded-lg">
              <p className="text-sm text-gray-600 mb-1">Status</p>
              <p className="text-lg font-bold text-green-600">✅ Autenticado</p>
            </div>
          </div>

          <div className="mt-8 p-6 bg-yellow-50 border-l-4 border-yellow-500 rounded">
            <p className="text-sm text-gray-600 mb-2">
              <strong>🚀 Phase 1 - Em Desenvolvimento</strong>
            </p>
            <p className="text-gray-700">
              ✅ Autenticação: Implementada<br/>
              ⏳ Calendário Litúrgico: Em breve<br/>
              ⏳ Biblioteca de Cantos: Em breve<br/>
              ⏳ Editor de Setlist: Em breve
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
