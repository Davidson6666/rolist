import bcrypt from 'bcryptjs';

export const hashPassword = async (senha: string): Promise<string> => {
  return bcrypt.hash(senha, 12);
};

export const comparePassword = async (senha: string, hash: string): Promise<boolean> => {
  return bcrypt.compare(senha, hash);
};
