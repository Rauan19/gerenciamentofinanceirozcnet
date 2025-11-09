import prisma from '../prisma.js';

class Account {
  static async findAll() {
    return await prisma.account.findMany({
      orderBy: { name: 'asc' }
    });
  }

  static async findById(id) {
    return await prisma.account.findUnique({
      where: { id }
    });
  }

  static async create(name, balance = 0) {
    return await prisma.account.create({
      data: { name, balance }
    });
  }

  static async update(id, name, balance) {
    try {
      return await prisma.account.update({
        where: { id },
        data: { name, balance }
      });
    } catch (error) {
      if (error.code === 'P2025') {
        return null; // Record not found
      }
      throw error;
    }
  }

  static async delete(id) {
    // Verificar se há transações usando esta conta
    const count = await prisma.transaction.count({
      where: { account_id: id }
    });
    
    if (count > 0) {
      throw new Error('Não é possível excluir conta com transações associadas');
    }

    try {
      await prisma.account.delete({
        where: { id }
      });
      return true;
    } catch (error) {
      if (error.code === 'P2025') {
        return false; // Record not found
      }
      throw error;
    }
  }

  static async countTransactions(accountId) {
    return await prisma.transaction.count({
      where: { account_id: accountId }
    });
  }
}

export default Account;
