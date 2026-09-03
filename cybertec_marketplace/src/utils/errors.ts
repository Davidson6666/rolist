import { Response } from 'express';

export class ApiError extends Error {
  constructor(
    public statusCode: number,
    public message: string,
    public details?: any
  ) {
    super(message);
    this.name = 'ApiError';
  }
}

export const sendError = (res: Response, statusCode: number, message: string, details?: any) => {
  return res.status(statusCode).json({
    error: message,
    ...(details && { details }),
  });
};

export const sendSuccess = (res: Response, statusCode: number, data: any) => {
  return res.status(statusCode).json(data);
};

export const handleError = (error: any, res: Response) => {
  console.error('Error:', error);

  if (error instanceof ApiError) {
    return sendError(res, error.statusCode, error.message, error.details);
  }

  if (error.message) {
    return sendError(res, 500, error.message);
  }

  return sendError(res, 500, 'Erro interno do servidor');
};

// Validação de email
export const isValidEmail = (email: string): boolean => {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
};

// Validação de CPF (simplificada)
export const isValidCPF = (cpf: string): boolean => {
  // Remove caracteres não numéricos
  const cpfClean = cpf.replace(/\D/g, '');

  // Verifica se tem 11 dígitos
  if (cpfClean.length !== 11) return false;

  // Verifica se não é uma sequência de números iguais
  if (/^(\d)\1{10}$/.test(cpfClean)) return false;

  return true;
};

// Validação de telefone
export const isValidPhone = (phone: string): boolean => {
  const phoneRegex = /^\d{10,15}$/;
  return phoneRegex.test(phone.replace(/\D/g, ''));
};

// Sanitizar entrada
export const sanitizeInput = (input: string): string => {
  return input.trim().replace(/[<>]/g, '');
};
