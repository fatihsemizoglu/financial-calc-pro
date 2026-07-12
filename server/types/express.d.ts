import { Request } from 'express';

declare module 'express' {
  interface Request {
    id?: string;
    user?: {
      userId: string;
      role: string;
      [key: string]: any; // Allow additional properties for auth module compatibility
    };
  }
}

export interface AuthenticatedRequest extends Request {
  id: string;
  user: {
    userId: string;
    role: string;
    [key: string]: any; // Allow additional properties for auth module compatibility
  };
}
