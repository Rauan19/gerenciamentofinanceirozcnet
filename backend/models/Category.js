import prisma from '../prisma.js';

class Category {
  static async findAll(type = null) {
    const where = type ? { type } : {};
    return await prisma.category.findMany({
      where,
      orderBy: { name: 'asc' }
    });
  }

  static async findById(id) {
    return await prisma.category.findUnique({
      where: { id }
    });
  }

  static async create(name, type) {
    return await prisma.category.create({
      data: { name, type }
    });
  }

  static async update(id, name, type) {
    try {
      return await prisma.category.update({
        where: { id },
        data: { name, type }
      });
    } catch (error) {
      if (error.code === 'P2025') {
        return null; // Record not found
      }
      throw error;
    }
  }

  static async delete(id) {
    // Verificar se há transações usando esta categoria
    const count = await prisma.transaction.count({
      where: { category_id: id }
    });
    
    if (count > 0) {
      throw new Error('Não é possível excluir categoria com transações associadas');
    }

    try {
      await prisma.category.delete({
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

  static async countTransactions(categoryId) {
    return await prisma.transaction.count({
      where: { category_id: categoryId }
    });
  }
}

export default Category;
