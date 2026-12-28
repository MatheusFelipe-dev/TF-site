# TF-site — TEAM FOGAÇA / FITNESS (MVP Front-end)

Front-end mobile-first do MVP da plataforma **TEAM FOGAÇA / FITNESS** (treinamento feminino adulto por assinatura), construído com **React 18 + Vite + TypeScript + Tailwind CSS v4 + React Router v6**.

## Como rodar localmente

```bash
npm install
npm run dev
```

Build de produção:

```bash
npm run build
npm run preview
```

## Principais rotas

- `/` — Landing Page
- `/quiz` e `/resultado` — Quiz comercial de 17 perguntas + recomendação por prioridade
- `/oferta` e `/checkout` — Planos Mensal, Trimestral e Anual + checkout simulado
- `/login`, `/cadastro`, `/recuperar-senha` — Autenticação + Acesso rápido (Modo Protótipo)
- `/triagem` — Anamnese protegida com bloqueio de segurança (CREF / SAMU 192)
- `/app`, `/app/programas`, `/app/treino/:id`, `/app/evolucao`, `/app/perfil`, `/app/cancelamento` — Área da assinante
- `/profissional` — Fila de anamneses bloqueadas para revisão e assinatura CREF
- `/admin` — CRUD do catálogo de exercícios e visão geral de assinaturas
