import { Router, Request, Response } from 'express';
import db from '../db/database';

const router = Router();

router.get('/', (_req: Request, res: Response) => {
  try {
    const productos = db.prepare('SELECT * FROM productos ORDER BY id ASC').all();
    res.json(productos);
  } catch (error) {
    console.error('Error querying productos:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

export default router;
