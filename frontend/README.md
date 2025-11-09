# Frontend - Gerenciamento Financeiro

## Instalação

As dependências já foram instaladas. Se precisar reinstalar:

```bash
cd frontend
npm install
```

## Executar em Desenvolvimento

```bash
npm start
```

O frontend estará disponível em `http://localhost:3000`

## Configuração

O frontend está configurado para se conectar ao backend em `http://localhost:3001` através do proxy configurado no `package.json`.

Se o backend estiver em outra porta, você pode criar um arquivo `.env` na pasta `frontend`:

```
REACT_APP_API_URL=http://localhost:3001
```

## Tecnologias Utilizadas

- React 18
- React Router DOM
- Axios
- Recharts (gráficos)
- TailwindCSS
- date-fns

## Estrutura

```
src/
├── components/     # Componentes reutilizáveis
│   ├── Layout.js
│   └── PrivateRoute.js
├── pages/         # Páginas da aplicação
│   ├── Login.js
│   ├── Dashboard.js
│   ├── Transactions.js
│   ├── Categories.js
│   └── Settings.js
├── services/      # Serviços de API
│   ├── api.js
│   └── services.js
├── App.js         # Componente principal
├── index.js       # Entry point
└── index.css      # Estilos globais (TailwindCSS)
```

## Build para Produção

```bash
npm run build
```

Os arquivos serão gerados na pasta `build/`.


