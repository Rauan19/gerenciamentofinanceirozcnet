import { execSync } from 'child_process';
import dotenv from 'dotenv';
import { fileURLToPath } from 'url';
import { dirname, resolve } from 'path';
import { existsSync } from 'fs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

// Caminho do arquivo .env (no diretório backend)
const envPath = resolve(__dirname, '..', '.env');

// Verificar se DATABASE_URL já está definida como variável de ambiente
if (!process.env.DATABASE_URL) {
  // Se não estiver definida, tentar carregar do .env
  if (existsSync(envPath)) {
    console.log('📄 Carregando variáveis de ambiente do arquivo .env...');
    const result = dotenv.config({ path: envPath });
    
    if (result.error) {
      console.error('❌ Erro ao carregar .env:', result.error.message);
      console.error('❌ Certifique-se de que o arquivo .env existe em:', envPath);
      process.exit(1);
    }
    
    console.log('✅ Arquivo .env carregado com sucesso');
  } else {
    console.error('❌ Arquivo .env não encontrado em:', envPath);
    console.error('❌ DATABASE_URL não está definida como variável de ambiente');
    console.error('❌ Crie o arquivo .env no diretório backend com: DATABASE_URL=postgres://...');
    process.exit(1);
  }
} else {
  console.log('✅ DATABASE_URL encontrada nas variáveis de ambiente');
}

// Verificar novamente se DATABASE_URL está definida
if (!process.env.DATABASE_URL) {
  console.error('❌ DATABASE_URL não encontrada');
  console.error('❌ Defina DATABASE_URL no arquivo .env ou como variável de ambiente');
  process.exit(1);
}

console.log('✅ DATABASE_URL configurada, executando prisma generate...');

try {
  // Executar prisma generate com as variáveis de ambiente
  execSync('npx prisma generate', {
    stdio: 'inherit',
    cwd: resolve(__dirname, '..'),
    env: {
      ...process.env,
      DATABASE_URL: process.env.DATABASE_URL
    }
  });
  console.log('✅ Prisma Client gerado com sucesso!');
} catch (error) {
  console.error('❌ Erro ao gerar Prisma Client');
  process.exit(1);
}

