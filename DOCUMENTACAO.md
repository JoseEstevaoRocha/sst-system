# 📚 DOCUMENTAÇÃO COMPLETA — SST Manager
## Sistema de Saúde e Segurança do Trabalho

---

## 🗂️ ESTRUTURA GERAL DO PROJETO

```
sst-system/
├── backend/          ← API Node.js + Prisma + PostgreSQL
├── frontend/         ← Interface React (Vite)
└── DOCUMENTACAO.md   ← Este arquivo
```

---

## ⚙️ BACKEND — Node.js + Express + Prisma

### Raiz do backend

| Arquivo | Função |
|---------|--------|
| `package.json` | Dependências e scripts (dev, start, db:migrate, db:seed) |
| `.env.example` | Modelo das variáveis de ambiente — copie para `.env` |
| `src/server.js` | Ponto de entrada — inicializa o servidor Express na porta configurada |
| `src/app.js` | Configura Express, CORS, rotas e middlewares globais |

---

### 📁 `src/prisma/`

| Arquivo | Função |
|---------|--------|
| `schema.prisma` | **Schema do banco de dados**. Define os modelos: `Empresa`, `Setor`, `Funcao`, `Colaborador` com seus relacionamentos e campos. Edite aqui para adicionar novas tabelas/colunas. |
| `client.js` | Singleton do Prisma Client — importado por todos os repositories. Não edite sem necessidade. |
| `seed.js` | Popula o banco com dados de exemplo (2 empresas, setores, funções e colaboradores). Execute com `npm run db:seed`. |

**Como adicionar uma nova tabela:**
1. Adicione o `model` em `schema.prisma`
2. Execute `npx prisma migrate dev --name nome_da_migracao`
3. Execute `npx prisma generate`
4. Crie o repository, service, controller e route correspondentes

---

### 📁 `src/schemas/`

| Arquivo | Função |
|---------|--------|
| `index.js` | Schemas de validação **Zod** para todas as entidades. Define tipos, campos obrigatórios, formatos e enums. |

**Como adicionar validação para nova entidade:**
```js
// Exemplo em src/schemas/index.js
const createMinhaEntidadeSchema = z.object({
  nome: z.string().min(2),
  empresa_id: z.number().int().positive(),
  // ...
});
```

---

### 📁 `src/repositories/`

Cada repository é responsável exclusivamente pelo **acesso ao banco de dados**. Nunca contém regras de negócio.

| Arquivo | Responsabilidade |
|---------|-----------------|
| `empresa.repository.js` | CRUD de empresas + busca por CNPJ + filtros |
| `setor.repository.js` | CRUD de setores + filtro por empresa |
| `funcao.repository.js` | CRUD de funções + filtro por setor/empresa |
| `colaborador.repository.js` | CRUD de colaboradores + filtros combinados (empresa, setor, status, busca textual) |

**Padrão de um repository:**
```js
async function findAll(filters) { return prisma.modelo.findMany({ where: filters }); }
async function findById(id) { return prisma.modelo.findUnique({ where: { id } }); }
async function create(data) { return prisma.modelo.create({ data }); }
async function update(id, data) { return prisma.modelo.update({ where: { id }, data }); }
async function remove(id) { return prisma.modelo.delete({ where: { id } }); }
```

---

### 📁 `src/services/`

Contém toda a **lógica de negócio**. Os services orquestram repositories e lançam erros semânticos.

| Arquivo | Responsabilidade |
|---------|-----------------|
| `empresa.service.js` | Valida CNPJ único, busca empresa por ID com erro 404 claro |
| `setor.service.js` | Valida existência da empresa antes de criar setor |
| `funcao.service.js` | Valida existência do setor antes de criar função |
| `colaborador.service.js` | **Regra crítica:** valida que setor pertence à empresa e que função pertence ao setor |
| `dashboard.service.js` | Agrega dados do banco para o dashboard: contagens, médias, próximos ASOs |
| `importacao.service.js` | Lê arquivo Excel, valida dados, cria setor/função se não existirem, importa colaboradores |

**Como adicionar nova regra de negócio:**
```js
// Adicione no service correspondente
async function criarMinhaEntidade(data) {
  // Valide relações
  const empresa = await empresaRepo.findById(data.empresa_id);
  if (!empresa) throw createError("Empresa não encontrada.", 404);
  // Execute a operação
  return meuRepo.create(data);
}
```

---

### 📁 `src/controllers/`

Camada fina: recebe a requisição HTTP, chama o service e retorna a resposta. **Não contém lógica de negócio.**

| Arquivo | Endpoints |
|---------|-----------|
| `empresa.controller.js` | GET /empresas, POST /empresas, GET /empresas/:id, PUT /empresas/:id, DELETE /empresas/:id |
| `setor.controller.js` | GET /setores?empresa_id=, POST /setores, GET /setores/:id, PUT /setores/:id, DELETE /setores/:id |
| `funcao.controller.js` | GET /funcoes?setor_id=&empresa_id=, POST /funcoes, ... |
| `colaborador.controller.js` | GET /colaboradores?empresa_id=&setor_id=&status=&search=, POST /colaboradores, ... |
| `dashboard.controller.js` | GET /dashboard?empresa_id= |
| `importacao.controller.js` | POST /importacao/colaboradores (multipart), GET /importacao/modelo |

---

### 📁 `src/routes/`

Define as rotas Express e conecta middlewares de validação Zod ao controller.

| Arquivo | Rota base |
|---------|-----------|
| `empresa.routes.js` | `/api/empresas` |
| `setor.routes.js` | `/api/setores` |
| `funcao.routes.js` | `/api/funcoes` |
| `colaborador.routes.js` | `/api/colaboradores` |
| `dashboard.routes.js` | `/api/dashboard` |
| `importacao.routes.js` | `/api/importacao` (com Multer para upload) |

**Como adicionar uma nova rota/módulo:**
1. Crie `src/routes/novaEntidade.routes.js`
2. Importe no `src/app.js`:
   ```js
   const novaRotas = require("./routes/novaEntidade.routes");
   app.use("/api/nova-entidade", novaRotas);
   ```

---

### 📁 `src/middlewares/`

| Arquivo | Função |
|---------|--------|
| `errorHandler.js` | Captura todos os erros da aplicação. Trata erros Zod (400), Prisma P2002/duplicata (409), P2025/not found (404) e erros genéricos (500). Exporta também `createError(msg, status)` para lançar erros semânticos nos services. |
| `validate.js` | Middleware que recebe um schema Zod e valida `req.body` antes de chegar no controller. |

---

## 🎨 FRONTEND — React + Vite

### Raiz do frontend

| Arquivo | Função |
|---------|--------|
| `package.json` | Dependências: React, React Router, Recharts, Lucide, React Hot Toast, Axios |
| `vite.config.js` | Configuração do Vite + proxy da API (redireciona /api para o backend) |
| `index.html` | HTML base — carrega as fontes Syne e DM Sans do Google Fonts |
| `src/main.jsx` | Ponto de entrada React — monta o app com BrowserRouter, ThemeProvider e Toaster |
| `src/App.jsx` | Define todas as rotas com React Router v6 |

---

### 📁 `src/styles/`

| Arquivo | Função |
|---------|--------|
| `global.css` | Variáveis CSS globais (modo claro e escuro via `data-theme`), reset, estilos base. **Edite aqui para mudar cores, fontes e tamanhos globais.** |

**Variáveis principais:**
```css
--accent: #2563eb;        /* Cor principal */
--bg-primary: #f8f9fc;    /* Fundo da página */
--bg-secondary: #ffffff;  /* Fundo de cards/sidebar */
--text-primary: #0f172a;  /* Texto principal */
--sidebar-width: 260px;   /* Largura da sidebar */
--topbar-height: 64px;    /* Altura da barra superior */
```

---

### 📁 `src/contexts/`

| Arquivo | Função |
|---------|--------|
| `ThemeContext.jsx` | Gerencia modo claro/escuro. Salva preferência no localStorage. Alterna via `data-theme` no `<html>`. Importe com `useTheme()` em qualquer componente. |

---

### 📁 `src/utils/`

| Arquivo | Função |
|---------|--------|
| `api.js` | Instância Axios configurada com baseURL `/api`. Define funções para cada endpoint agrupadas por entidade: `empresasAPI`, `setoresAPI`, `funcoesAPI`, `colaboradoresAPI`, `dashboardAPI`, `importacaoAPI`. Interceptor global trata erros e exibe toast. |

**Como adicionar uma nova entidade na API:**
```js
export const novaEntidadeAPI = {
  listar: (params) => api.get("/nova-entidade", { params }),
  criar: (data) => api.post("/nova-entidade", data),
  // ...
};
```

---

### 📁 `src/components/layout/`

| Arquivo | Função |
|---------|--------|
| `Layout.jsx` | Componente raiz do layout: posiciona Sidebar + Topbar + `<Outlet>` (conteúdo da página) |
| `Layout.module.css` | Grid do layout, margens responsivas |
| `Sidebar.jsx` | Menu lateral com navegação, logo, botão de colapso |
| `Sidebar.module.css` | Estilos da sidebar: largura, animações de colapso, links ativos |
| `Topbar.jsx` | Barra superior: título da página, botão tema claro/escuro, notificações, avatar |
| `Topbar.module.css` | Estilos da topbar |

**Como adicionar uma nova página ao menu:**
```js
// Em Sidebar.jsx, adicione ao array NAV:
{ to: "/nova-pagina", icon: MeuIcone, label: "Nova Página" }

// Em Topbar.jsx, adicione ao PAGE_TITLES:
"/nova-pagina": { title: "Nova Página", sub: "Descrição da página" }

// Em App.jsx, adicione a Route:
<Route path="nova-pagina" element={<NovaPagina />} />
```

---

### 📁 `src/components/ui/`

| Arquivo | Função |
|---------|--------|
| `UI.jsx` | Biblioteca de componentes reutilizáveis |
| `UI.module.css` | Estilos de todos os componentes UI |

**Componentes disponíveis:**

| Componente | Props principais | Uso |
|-----------|-----------------|-----|
| `<Button>` | `variant`, `size`, `loading`, `icon` | Botões primários, secundários, ghost, danger |
| `<Input>` | `label`, `error`, `icon` | Campos de texto com label e erro |
| `<Select>` | `label`, `error` | Dropdowns com label |
| `<Badge>` | `label`, `color` | Tags coloridas de status |
| `<Card>` | `className` | Container com borda e sombra |
| `<StatCard>` | `label`, `value`, `icon`, `color` | Card de métricas do dashboard |
| `<Modal>` | `open`, `onClose`, `title`, `width` | Diálogo modal |
| `<SearchBar>` | `value`, `onChange`, `placeholder` | Campo de busca estilizado |
| `<EmptyState>` | `icon`, `title`, `description`, `action` | Estado vazio de listagens |
| `<Loading>` | `text` | Indicador de carregamento |
| `<Confirm>` | `open`, `onClose`, `onConfirm`, `title`, `message` | Diálogo de confirmação de exclusão |

---

### 📁 `src/pages/`

Cada página tem dois arquivos: `NomePagina.jsx` (lógica) e `NomePagina.module.css` (estilos).

| Página | Arquivo | Funcionalidades |
|--------|---------|----------------|
| Dashboard | `Dashboard/Dashboard.jsx` | Cards de métricas, gráficos de barras/pizza (Recharts), lista de próximos ASOs, colaboradores recentes, filtro por empresa |
| Empresas | `Empresas/Empresas.jsx` | Grid de cards, CRUD completo, busca, filtro por status, modal de visualização |
| Colaboradores | `Colaboradores/Colaboradores.jsx` | Tabela com filtros encadeados (empresa → setor → status → busca), CRUD completo, selects dependentes |
| Setores | `Setores/Setores.jsx` | Grid de cards, CRUD, filtro por empresa |
| Funções | `Funcoes/Funcoes.jsx` | Grid de cards, CRUD, filtros encadeados (empresa → setor), exibe periodicidade do ASO |
| Importação | `Importacao/Importacao.jsx` | Dropzone drag-and-drop, download do modelo Excel, resultado com erros por linha |

---

## 🚀 COMO ADICIONAR UMA NOVA PÁGINA/MÓDULO

### Passo a passo completo:

**1. Backend — Schema:**
```prisma
// prisma/schema.prisma
model MinhaEntidade {
  id         Int      @id @default(autoincrement())
  empresa_id Int
  nome       String
  empresa    Empresa  @relation(...)
  createdAt  DateTime @default(now())
  updatedAt  DateTime @updatedAt
  @@map("minhas_entidades")
}
```

**2. Backend — Repository:**
```js
// src/repositories/minhaEntidade.repository.js
const prisma = require("../prisma/client");
async function findAll(filters) { return prisma.minhaEntidade.findMany({ where: filters }); }
// ... create, update, remove
module.exports = { findAll, ... };
```

**3. Backend — Service:**
```js
// src/services/minhaEntidade.service.js
const repo = require("../repositories/minhaEntidade.repository");
const { createError } = require("../middlewares/errorHandler");
async function listar(filters) { return repo.findAll(filters); }
// ... adicione regras de negócio aqui
module.exports = { listar, ... };
```

**4. Backend — Schema Zod:**
```js
// src/schemas/index.js — adicione:
const createMinhaEntidadeSchema = z.object({ nome: z.string().min(2), empresa_id: z.number() });
module.exports = { ..., createMinhaEntidadeSchema };
```

**5. Backend — Controller + Route:**
```js
// src/controllers/minhaEntidade.controller.js
const service = require("../services/minhaEntidade.service");
async function listar(req, res, next) { try { res.json(await service.listar(req.query)); } catch(e){next(e);} }
module.exports = { listar };

// src/routes/minhaEntidade.routes.js
const router = require("express").Router();
router.get("/", require("../controllers/minhaEntidade.controller").listar);
module.exports = router;
```

**6. Backend — Registrar rota em `app.js`:**
```js
app.use("/api/minha-entidade", require("./routes/minhaEntidade.routes"));
```

**7. Frontend — API:**
```js
// src/utils/api.js — adicione:
export const minhaEntidadeAPI = {
  listar: (params) => api.get("/minha-entidade", { params }),
  criar: (data) => api.post("/minha-entidade", data),
};
```

**8. Frontend — Página:**
```jsx
// src/pages/MinhaEntidade/MinhaEntidade.jsx
// Baseie-se em Setores.jsx — é o mais simples
```

**9. Frontend — Registrar:**
```js
// src/components/layout/Sidebar.jsx — adicione ao NAV
{ to: "/minha-entidade", icon: MeuIcone, label: "Minha Entidade" }

// src/App.jsx — adicione Route
<Route path="minha-entidade" element={<MinhaEntidade />} />
```

---

## 🗄️ BANCO DE DADOS

### Migrations
```bash
# Criar nova migration após editar schema.prisma
cd backend
npx prisma migrate dev --name descricao_da_mudanca

# Ver banco pelo navegador
npm run db:studio

# Popular com dados de exemplo
npm run db:seed
```

### IDs numéricos
Todos os IDs são inteiros sequenciais (`@id @default(autoincrement())`):
- Empresas: 1, 2, 3...
- Setores: 1, 2, 3...
- Funções: 1, 2, 3...
- Colaboradores: 1, 2, 3...

---

## 🔧 SCRIPTS DISPONÍVEIS

### Backend
```bash
npm run dev          # Inicia em modo desenvolvimento (nodemon)
npm run start        # Inicia em produção
npm run db:generate  # Regenera Prisma Client
npm run db:migrate   # Executa migrations pendentes
npm run db:studio    # Abre GUI do banco de dados
npm run db:seed      # Popula com dados de exemplo
```

### Frontend
```bash
npm run dev          # Inicia servidor de desenvolvimento (porta 5173)
npm run build        # Gera build de produção em /dist
npm run preview      # Pré-visualiza o build de produção
```

---

## 🌐 VARIÁVEIS DE AMBIENTE

### Backend (`.env`)
```env
DATABASE_URL="postgresql://usuario:senha@localhost:5432/sst_db"
PORT=3001
NODE_ENV=development
FRONTEND_URL=http://localhost:5173
```

---

## 📡 ENDPOINTS DA API

### Empresas
| Método | Rota | Descrição |
|--------|------|-----------|
| GET | `/api/empresas` | Lista empresas (filtros: `?search=&status=`) |
| POST | `/api/empresas` | Cria empresa |
| GET | `/api/empresas/:id` | Busca empresa com setores |
| PUT | `/api/empresas/:id` | Atualiza empresa |
| DELETE | `/api/empresas/:id` | Exclui empresa |

### Setores
| Método | Rota | Descrição |
|--------|------|-----------|
| GET | `/api/setores` | Lista setores (filtro: `?empresa_id=1`) |
| POST | `/api/setores` | Cria setor |
| PUT | `/api/setores/:id` | Atualiza setor |
| DELETE | `/api/setores/:id` | Exclui setor |

### Funções
| Método | Rota | Descrição |
|--------|------|-----------|
| GET | `/api/funcoes` | Lista funções (filtros: `?setor_id=1&empresa_id=1`) |
| POST | `/api/funcoes` | Cria função |
| PUT | `/api/funcoes/:id` | Atualiza função |
| DELETE | `/api/funcoes/:id` | Exclui função |

### Colaboradores
| Método | Rota | Descrição |
|--------|------|-----------|
| GET | `/api/colaboradores` | Lista (filtros: `?empresa_id=&setor_id=&status=&search=`) |
| POST | `/api/colaboradores` | Cria colaborador |
| GET | `/api/colaboradores/:id` | Busca colaborador |
| PUT | `/api/colaboradores/:id` | Atualiza colaborador |
| DELETE | `/api/colaboradores/:id` | Exclui colaborador |

### Dashboard
| Método | Rota | Descrição |
|--------|------|-----------|
| GET | `/api/dashboard` | Stats gerais (filtro: `?empresa_id=1`) |

### Importação
| Método | Rota | Descrição |
|--------|------|-----------|
| POST | `/api/importacao/colaboradores` | Upload Excel (multipart/form-data, campo: `arquivo`) |
| GET | `/api/importacao/modelo` | Baixa modelo Excel |

---

## 🔮 FUNCIONALIDADES FUTURAS (JÁ PREPARADAS)

O sistema foi arquitetado para suportar facilmente:

| Funcionalidade | Como implementar |
|---------------|-----------------|
| **Autenticação JWT** | Criar `src/middlewares/auth.js` e adicionar nas rotas |
| **Multi-tenant SaaS** | `empresa_id` já está em todas as entidades |
| **Soft delete** | Substituir `remove()` por `update({ status: "Inativo" })` |
| **Auditoria** | `createdAt` e `updatedAt` já existem em todos os modelos |
| **Matriz de Riscos** | Criar `model Risco` com relação a `Funcao` |
| **Controle de exames (NR7)** | Criar `model Exame` com relação a `Colaborador` |
| **Dashboard por empresa** | Filtro `?empresa_id=` já implementado |
| **Notificações de ASO** | Usar dados de `proximosAsos` do dashboard |
| **Integração WhatsApp** | Adicionar serviço externo no `importacao.service.js` |

---

## 🎨 PERSONALIZAÇÃO VISUAL

Para mudar o visual do sistema, edite `src/styles/global.css`:

```css
:root {
  --accent: #sua-cor-principal;       /* Azul → qualquer cor */
  --bg-primary: #fundo-das-paginas;
  --sidebar-width: 280px;             /* Sidebar mais larga */
  --radius: 8px;                      /* Bordas mais retas */
}
```

Para mudar as fontes, edite `index.html` (Google Fonts) e `global.css`:
```css
body { font-family: 'SuaFonte', sans-serif; }
h1, h2, h3, h4 { font-family: 'SuaFonteTitulo', sans-serif; }
```
