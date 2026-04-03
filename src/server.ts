import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import path from 'path';
import http from 'http';
import { seed } from './db/seed';
import productosRouter from './routes/productos';
import { attachWsServer } from './ws/wsServer';

seed();

const app = express();
const PORT = 3000;

app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, '../public')));

app.use('/api/productos', productosRouter);

app.get('/', (_req, res) => {
  res.sendFile(path.join(__dirname, '../public/index.html'));
});

const server = http.createServer(app);
attachWsServer(server);

server.listen(PORT, () => {
  console.log(`Server running at http://localhost:${PORT}`);
});

export default app;
