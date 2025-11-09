# Gerenciamento Financeiro

Sistema completo de gerenciamento financeiro para uma única empresa.

## Tecnologias

### Backend
- Node.js + Express
- SQLite (better-sqlite3)
- JWT para autenticação
- bcrypt para hash de senhas

### Frontend
- React
- React Router
- Recharts para gráficos
- TailwindCSS para estilização
- Axios para requisições HTTP

## Instalação

### 1. Instalar dependências

```bash
npm run install:all
```

Ou manualmente:

```bash
# Backend
cd backend
npm install

# Frontend
cd ../frontend
npm install
```

### 2. Configurar variáveis de ambiente

O arquivo `.env` já está criado no backend com valores padrão. Para produção, altere o `JWT_SECRET`.

### 3. Executar o sistema

Em terminais separados:

```bash
# Terminal 1 - Backend
npm run dev:backend

# Terminal 2 - Frontend
npm run dev:frontend
```

O backend estará em `http://localhost:3001` e o frontend em `http://localhost:3000`.

## Credenciais Padrão

- **Email:** admin@financeiro.com
- **Senha:** admin123

## Estrutura do Projeto

```
├── backend/
│   ├── models/          # Models (User, Category, Transaction, Account)
│   ├── controllers/    # Controllers (lógica de negócio)
│   ├── routes/         # Rotas da API (roteamento)
│   ├── middleware/     # Middlewares (auth)
│   ├── database.js     # Configuração do SQLite
│   └── server.js       # Servidor Express
├── frontend/
│   ├── src/
│   │   ├── components/ # Componentes React
│   │   ├── pages/      # Páginas
│   │   ├── services/   # Serviços de API
│   │   └── App.js      # App principal
│   └── public/
└── package.json
```

### Arquitetura MVC

O backend segue o padrão **MVC (Model-View-Controller)**:

- **Models** (`backend/models/`): Classes que encapsulam a lógica de acesso ao banco de dados
- **Controllers** (`backend/controllers/`): Classes que processam requisições HTTP e coordenam a lógica de negócio
- **Routes** (`backend/routes/`): Definem os endpoints e conectam às ações dos controllers

## Funcionalidades

- ✅ Autenticação com JWT
- ✅ Gerenciamento de categorias (entrada/saída)
- ✅ Gerenciamento de transações financeiras
- ✅ Gerenciamento de contas (opcional)
- ✅ Dashboard com gráficos
- ✅ Relatórios e consultas SQL
- ✅ Exportação de transações em CSV
- ✅ Filtros avançados

## API Endpoints

### Autenticação
- `POST /auth/login` - Login
- `GET /me` - Dados do usuário logado

### Categorias
- `GET /categories` - Listar categorias
- `POST /categories` - Criar categoria
- `PUT /categories/:id` - Editar categoria
- `DELETE /categories/:id` - Excluir categoria

### Transações
- `GET /transactions` - Listar transações (com filtros)
- `POST /transactions` - Criar transação
- `PUT /transactions/:id` - Editar transação
- `DELETE /transactions/:id` - Excluir transação
- `GET /transactions/export` - Exportar CSV

### Relatórios
- `GET /reports/summary` - Resumo do período
- `GET /reports/top-day-expense` - Dia com maior gasto
- `GET /reports/top-month-expense` - Mês com maior gasto
- `GET /reports/top-month-income` - Mês com maior entrada
- `GET /reports/expenses-by-category` - Despesas por categoria
- `GET /reports/cashflow` - Fluxo financeiro

### Contas
- `GET /accounts` - Listar contas
- `POST /accounts` - Criar conta
- `PUT /accounts/:id` - Editar conta
- `DELETE /accounts/:id` - Excluir conta

## Banco de Dados

O banco SQLite é criado automaticamente na primeira execução em `backend/finance.db`.

### Schema

- `users` - Usuários do sistema
- `categories` - Categorias de transações
- `accounts` - Contas financeiras
- `transactions` - Transações financeiras

## Desenvolvimento

O sistema usa hot-reload tanto no backend (com `--watch`) quanto no frontend (React Scripts).

