# 🛡️ SST Manager — Sistema de Saúde e Segurança do Trabalho

Sistema completo de gestão SST com backend Node.js/Prisma e frontend React.

---

## ⚡ INÍCIO RÁPIDO

### Pré-requisitos
- Node.js 18+
- PostgreSQL rodando localmente (ou Docker)
- npm ou yarn

---

### 1. Configurar o banco de dados

```bash
# Opção A: PostgreSQL local
# Crie o banco: createdb sst_db

# Opção B: Docker
docker run --name sst-postgres -e POSTGRES_PASSWORD=postgres -e POSTGRES_DB=sst_db -p 5432:5432 -d postgres
```

---

### 2. Configurar e rodar o Backend

```bash
cd backend

# Instalar dependências
npm install

# Criar arquivo de ambiente
cp .env.example .env
# Edite .env com sua string de conexão PostgreSQL

# Gerar o Prisma Client
npm run db:generate

# Executar as migrations (cria as tabelas)
npm run db:migrate

# Popular com dados de exemplo (opcional mas recomendado)
npm run db:seed

# Iniciar o servidor em desenvolvimento
npm run dev
# API disponível em http://localhost:3001
```

---

### 3. Configurar e rodar o Frontend

```bash
# Em outro terminal
cd frontend

# Instalar dependências
npm install

# Iniciar o servidor de desenvolvimento
npm run dev
# Interface disponível em http://localhost:5173
```

---

## 📁 Estrutura do Projeto

```
sst-system/
├── backend/
│   ├── prisma/
│   │   └── schema.prisma         ← Modelos do banco de dados
│   └── src/
│       ├── server.js             ← Ponto de entrada
│       ├── app.js                ← Configuração Express
│       ├── prisma/
│       │   ├── client.js         ← Singleton Prisma
│       │   └── seed.js           ← Dados de exemplo
│       ├── schemas/              ← Validação Zod
│       ├── repositories/         ← Acesso ao banco
│       ├── services/             ← Regras de negócio
│       ├── controllers/          ← Handlers HTTP
│       ├── routes/               ← Rotas Express
│       └── middlewares/          ← Erros, validação
│
├── frontend/
│   └── src/
│       ├── App.jsx               ← Rotas React
│       ├── main.jsx              ← Entrada React
│       ├── styles/global.css     ← Variáveis e estilos globais
│       ├── contexts/             ← ThemeContext (claro/escuro)
│       ├── utils/api.js          ← Funções de API (Axios)
│       ├── components/
│       │   ├── layout/           ← Sidebar, Topbar, Layout
│       │   └── ui/               ← Button, Modal, Badge, etc.
│       └── pages/
│           ├── Dashboard/
│           ├── Empresas/
│           ├── Colaboradores/
│           ├── Setores/
│           ├── Funcoes/
│           └── Importacao/
│
└── DOCUMENTACAO.md               ← Documentação completa
```

---

## 🔗 Endpoints principais

| Rota | Descrição |
|------|-----------|
| `GET /api/empresas` | Lista empresas |
| `GET /api/colaboradores?empresa_id=1` | Filtra colaboradores |
| `GET /api/dashboard?empresa_id=1` | Métricas do dashboard |
| `GET /api/importacao/modelo` | Baixa planilha modelo |
| `POST /api/importacao/colaboradores` | Importa Excel |

---

## 🎨 Funcionalidades

- ✅ Dashboard com gráficos interativos
- ✅ CRUD completo de Empresas, Colaboradores, Setores e Funções
- ✅ Filtros encadeados (empresa → setor → função)
- ✅ Importação em lote via Excel
- ✅ Modo claro e escuro
- ✅ Validação completa com Zod
- ✅ IDs numéricos sequenciais (1, 2, 3...)
- ✅ Alertas de ASO vencidos e próximos
- ✅ Design responsivo

---

> Leia `DOCUMENTACAO.md` para guia completo de como modificar e expandir o sistema.
