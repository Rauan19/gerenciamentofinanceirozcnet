import prisma from './prisma.js';
import bcrypt from 'bcryptjs';

// Função para inicializar o banco de dados e criar dados iniciais
async function initDatabase() {
  try {
    // Verificar conexão
    try {
      await prisma.$connect();
    } catch (error) {
      console.error('❌ Erro ao conectar:', error);
      throw error;
    }

    // Seed: Criar admin inicial
    try {
      const adminExists = await prisma.user.findUnique({
        where: { email: 'admin@financeiro.com' }
      });

      if (!adminExists) {
        const passwordHash = bcrypt.hashSync('adminzcnet123', 10);
        await prisma.user.create({
          data: {
            name: 'Administrador',
            email: 'admin@financeiro.com',
            password_hash: passwordHash
          }
        });
      }
    } catch (error) {
      if (error.code === 'P2021' || error.message.includes('does not exist')) {
        throw new Error('Tabelas não existem no banco de dados. Execute: npx prisma db push');
      }
      throw error;
    }

    // Seed: Criar categorias iniciais
    const categoriesCount = await prisma.category.count();
    
    if (categoriesCount === 0) {
      // Categorias de entrada
      await prisma.category.createMany({
        data: [
          { name: 'Salário', type: 'income' },
          { name: 'Freelance', type: 'income' },
          { name: 'Investimentos', type: 'income' },
          { name: 'Outros', type: 'income' },
          // Categorias de saída
          { name: 'Alimentação', type: 'expense' },
          { name: 'Transporte', type: 'expense' },
          { name: 'Moradia', type: 'expense' },
          { name: 'Saúde', type: 'expense' },
          { name: 'Educação', type: 'expense' },
          { name: 'Lazer', type: 'expense' },
          { name: 'Outros', type: 'expense' }
        ]
      });
    }

    // Seed: Criar contas iniciais
    const accountsCount = await prisma.account.count();
    
    if (accountsCount === 0) {
      await prisma.account.createMany({
        data: [
          { name: 'Caixa', balance: 0 },
          { name: 'Banco Principal', balance: 0 }
        ]
      });
    }
  } catch (error) {
    console.error('❌ Erro ao inicializar banco de dados:', error.message);
    if (error.message.includes('Tabelas não existem')) {
      console.error('\n💡 Execute o comando abaixo para criar as tabelas:');
      console.error('   npx prisma db push\n');
    }
    throw error;
  }
}

// Inicializar banco de dados
await initDatabase();

// Exportar prisma para compatibilidade
export default prisma;
