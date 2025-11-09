import { createRequire } from 'module';
import dotenv from 'dotenv';
import { fileURLToPath } from 'url';
import { dirname, resolve } from 'path';

// Obter o diretório atual
const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

// Caminho do arquivo .env
const envPath = resolve(__dirname, '.env');

// Carregar variáveis de ambiente
const result = dotenv.config({ path: envPath, encoding: 'utf8' });

if (result.error) {
  console.error('❌ Erro ao carregar .env:', result.error);
  throw result.error;
}

// Verificar se DATABASE_URL está definida
if (!process.env.DATABASE_URL) {
  console.error('❌ DATABASE_URL não encontrada no arquivo .env');
  throw new Error('DATABASE_URL não está definida');
}

const require = createRequire(import.meta.url);
const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient({
  datasources: {
    db: {
      url: process.env.DATABASE_URL
    }
  },
  log: ['error', 'warn'],
});

export default prisma;
