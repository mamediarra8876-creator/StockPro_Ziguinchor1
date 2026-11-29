import { Request, Response, NextFunction } from 'express';
import { ZodError } from 'zod';
import { Prisma } from '@prisma/client';

export interface AppError extends Error {
  statusCode?: number;
  details?: any;
}

export const errorHandler = (
  err: any,
  req: Request,
  res: Response,
  next: NextFunction
): void => {
  // Zod Validation Error
  if (err instanceof ZodError) {
    res.status(400).json({
      message: 'Erreur de validation des données',
      errors: err.errors.map((e) => ({
        field: e.path.join('.'),
        message: e.message,
      })),
    });
    return;
  }

  // Prisma Known Request Error
  if (err instanceof Prisma.PrismaClientKnownRequestError) {
    switch (err.code) {
      case 'P2002':
        res.status(409).json({
          message: 'Un enregistrement avec cette valeur unique existe déjà',
          target: err.meta?.target,
        });
        return;
      case 'P2025':
        res.status(404).json({
          message: 'Enregistrement introuvable dans la base de données',
        });
        return;
      case 'P2003':
        res.status(400).json({
          message: 'Violation de contrainte de clé étrangère',
        });
        return;
      default:
        res.status(400).json({
          message: `Erreur de base de données [${err.code}]: ${err.message}`,
        });
        return;
    }
  }

  // JWT Errors
  if (err.name === 'JsonWebTokenError') {
    res.status(401).json({ message: 'Token JWT invalide' });
    return;
  }
  if (err.name === 'TokenExpiredError') {
    res.status(401).json({ message: 'Token JWT expiré' });
    return;
  }

  // Custom App Error
  const statusCode = err.statusCode || 500;
  const message = err.message || 'Erreur interne du serveur';

  if (process.env.NODE_ENV !== 'test') {
    console.error('Unhandled Error:', err);
  }

  res.status(statusCode).json({
    message,
    ...(process.env.NODE_ENV === 'development' && { stack: err.stack }),
  });
};
