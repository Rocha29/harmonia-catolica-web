# Harmonia Católica — Web

Frontend do portal de música litúrgica católica, construído com **Next.js 14 App Router**, TypeScript e Tailwind CSS.

---

## Stack

| Camada | Tecnologia |
|--------|-----------|
| Framework | Next.js 14 (App Router) |
| Linguagem | TypeScript |
| Estilo | Tailwind CSS + CSS Variables |
| Ícones | Lucide React |
| Auth | JWT (token em `localStorage`) |
| API | Express 5 — [`harmonia-catolica-api`](https://github.com/Rocha29/harmonia-catolica-api) |

---

## Funcionalidades

### Dashboard
- **Liturgia em tempo real** — dia litúrgico, cor e tempo litúrgico exibidos no Hero
- **Leituras Completas** — modal com 1ª Leitura, Salmo Responsorial (refrão em destaque), 2ª Leitura (quando houver) e Evangelho, consumidos diretamente da API pública [liturgia.up.railway.app](https://liturgia.up.railway.app/)
- **Saúde do Repertório** — gráfico de barras com cantos dominados, na geladeira, novos e em estudo
- **Flashcards de Ensaio** — prévia do próximo cartão do deck com CTA para iniciar o ensaio
- Estatísticas de cantos, setlists e perfil do músico
- Ranking da comunidade e próximos eventos

### Biblioteca de Cantos (`/biblioteca`)
- Busca por título, compositor, estilo e momento da missa
- Paginação e filtros combinados

### Setlists (`/setlists` e `/setlists/[id]`)
- Criação e gestão de setlists por data e perfil (solene / carismático)
- Builder com busca inline por momento da missa (Entrada, Glória, Salmo, etc.)
- Compartilhamento via link público e WhatsApp
- **Modo Live** — overlay fullscreen para uso no altar:
  - Navegação anterior/próxima com indicadores por pontos
  - Exibição de letra e notas do canto
  - Toggle de tema dark/light
  - Botão minimizar para voltar ao builder

### Deck de Expansão (`/ensaio`)
- Flashcards dos cantos com status `nova`, `geladeira` ou `estudando`
- Três ações por cartão: **Ignorar** (pula), **Já Dominamos** (→ `dominada`), **Vamos Ensaiar** (→ `estudando`)
- Barra de progresso e estado vazio com recarregamento
- Novas músicas valem +50 pts no ranking da comunidade

### Calendário Litúrgico (`/calendario`)
- Visualização mensal com tempo e cor litúrgica
- Filtros por ciclo (A/B/C) e tempo

### Comunidade (`/comunidade`)
- Ranking de ministérios por pontuação
- Cadastro e listagem de eventos

---

## Começar

```bash
npm install
npm run dev      # porta 3000
```

A API deve estar rodando em `http://localhost:3001`.  
Configure em `src/lib/api.ts` se necessário.

### Variável de ambiente (opcional)

```env
# .env.local
NEXT_PUBLIC_API_URL=http://localhost:3001
```

---

## Estrutura relevante

```
src/
├── app/
│   ├── dashboard/        # Página principal + widget de liturgia
│   ├── biblioteca/       # Catálogo de cantos
│   ├── setlists/[id]/    # Builder + Modo Live
│   ├── ensaio/           # Deck de flashcards
│   └── calendario/       # Calendário litúrgico
├── components/
│   ├── AppLayout.tsx     # Shell autenticado + nav mobile
│   ├── Sidebar.tsx       # Sidebar desktop
│   ├── LiturgiaModal.tsx # Modal de leituras do dia
│   └── Toast.tsx         # Notificações
└── lib/
    └── api.ts            # fetch autenticado com token JWT
```
