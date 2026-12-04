import jwt from 'jsonwebtoken';
import type { Request, Response, NextFunction } from 'express';

declare global {
    namespace Express {
        interface Request {
            userId?: number;
        }
    }
}

export function authenticate(req: Request, res: Response, next: NextFunction) {
    const token = req.cookies.session;
    try {
        const secret = process.env.JWT_SECRET!;
        const payload = jwt.verify(token, secret, { algorithms: ['HS256'], });
        if (typeof payload === 'string') throw new Error('Invalid token');

        const userId = Number(payload.userId!);
        req.userId = userId;
        next();
    } catch (error) {
        res.status(401).json({ error: 'Please log in' });
    }
}