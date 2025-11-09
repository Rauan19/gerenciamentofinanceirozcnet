import prisma from '../prisma.js';

class User {
  static async findByEmail(email) {
    return await prisma.user.findUnique({
      where: { email }
    });
  }

  static async findById(id) {
    return await prisma.user.findUnique({
      where: { id },
      select: {
        id: true,
        name: true,
        email: true,
        created_at: true
      }
    });
  }

  static async create(name, email, passwordHash) {
    const user = await prisma.user.create({
      data: {
        name,
        email,
        password_hash: passwordHash
      },
      select: {
        id: true,
        name: true,
        email: true,
        created_at: true
      }
    });
    return user;
  }
}

export default User;
