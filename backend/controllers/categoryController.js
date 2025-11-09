import Category from '../models/Category.js';

class CategoryController {
  async list(req, res) {
    try {
      const { type } = req.query;
      const categories = await Category.findAll(type);
      res.json(categories);
    } catch (error) {
      res.status(500).json({ error: 'Erro ao listar categorias' });
    }
  }

  async create(req, res) {
    try {
      const { name, type } = req.body;

      if (!name || !type) {
        return res.status(400).json({ error: 'Nome e tipo são obrigatórios' });
      }

      if (!['income', 'expense'].includes(type)) {
        return res.status(400).json({ error: 'Tipo deve ser income ou expense' });
      }

      const category = await Category.create(name, type);
      res.status(201).json(category);
    } catch (error) {
      res.status(500).json({ error: 'Erro ao criar categoria' });
    }
  }

  async update(req, res) {
    try {
      const { id } = req.params;
      const { name, type } = req.body;

      if (!name || !type) {
        return res.status(400).json({ error: 'Nome e tipo são obrigatórios' });
      }

      if (!['income', 'expense'].includes(type)) {
        return res.status(400).json({ error: 'Tipo deve ser income ou expense' });
      }

      // Converter ID de string para número
      const categoryId = parseInt(id);
      if (isNaN(categoryId)) {
        return res.status(400).json({ error: 'ID inválido' });
      }

      const category = await Category.update(categoryId, name, type);

      if (!category) {
        return res.status(404).json({ error: 'Categoria não encontrada' });
      }

      res.json(category);
    } catch (error) {
      console.error('Erro ao editar categoria:', error);
      res.status(500).json({ error: 'Erro ao editar categoria' });
    }
  }

  async delete(req, res) {
    try {
      const { id } = req.params;

      // Converter ID de string para número
      const categoryId = parseInt(id);
      if (isNaN(categoryId)) {
        return res.status(400).json({ error: 'ID inválido' });
      }

      try {
        const deleted = await Category.delete(categoryId);
        
        if (!deleted) {
          return res.status(404).json({ error: 'Categoria não encontrada' });
        }

        res.json({ message: 'Categoria excluída com sucesso' });
      } catch (error) {
        if (error.message.includes('transações associadas')) {
          return res.status(400).json({ error: error.message });
        }
        throw error;
      }
    } catch (error) {
      console.error('Erro ao excluir categoria:', error);
      res.status(500).json({ error: 'Erro ao excluir categoria' });
    }
  }
}

export default new CategoryController();
