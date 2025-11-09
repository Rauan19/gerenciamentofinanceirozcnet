import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

// Obter o diretório atual
const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

// Carregar variáveis de ambiente PRIMEIRO - especificar o caminho explícito
dotenv.config({ path: join(__dirname, '.env') });

import './database.js'; // Inicializa o banco de dados

// Importar rotas
import authRoutes from './routes/auth.js';
import userRoutes from './routes/users.js';
import categoryRoutes from './routes/categories.js';
import transactionRoutes from './routes/transactions.js';
import reportRoutes from './routes/reports.js';
import accountRoutes from './routes/accounts.js';

const app = express();
const PORT = process.env.PORT || 3005;

app.use(cors());
app.use(express.json());

// Rotas
app.use('/auth', authRoutes);
app.use('/me', userRoutes);
app.use('/categories', categoryRoutes);
app.use('/transactions', transactionRoutes);
app.use('/reports', reportRoutes);
app.use('/accounts', accountRoutes);

// Health check
app.get('/health', (req, res) => {
  res.json({ status: 'ok', database: 'connected' });
});

app.listen(PORT, () => {
  console.log(`Backend rodando na porta ${PORT}`);
});

