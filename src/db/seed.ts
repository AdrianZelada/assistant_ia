import db from './database';
import { createSchema } from './schema';

const categorias = [
  'Electrónica',
  'Ropa',
  'Hogar',
  'Deportes',
  'Juguetes',
  'Alimentos',
  'Herramientas',
  'Libros',
  'Belleza',
  'Automotriz',
];

const prefijos: Record<string, string[]> = {
  'Electrónica': ['Laptop', 'Smartphone', 'Tablet', 'Monitor', 'Auriculares', 'Teclado', 'Mouse', 'Cámara', 'Televisor', 'Cargador'],
  'Ropa': ['Camisa', 'Pantalón', 'Vestido', 'Chaqueta', 'Zapatos', 'Calcetines', 'Gorra', 'Bufanda', 'Guantes', 'Suéter'],
  'Hogar': ['Silla', 'Mesa', 'Lámpara', 'Almohada', 'Cortina', 'Alfombra', 'Espejo', 'Estante', 'Florero', 'Cuadro'],
  'Deportes': ['Pelota', 'Raqueta', 'Bicicleta', 'Mancuerna', 'Colchoneta', 'Casco', 'Guantes de boxeo', 'Patines', 'Canasta', 'Red'],
  'Juguetes': ['Muñeca', 'Auto de juguete', 'Rompecabezas', 'Bloques', 'Pelota de espuma', 'Juego de mesa', 'Robot', 'Peluche', 'Cometa', 'Yoyo'],
  'Alimentos': ['Café', 'Té', 'Cereal', 'Galletas', 'Aceite de oliva', 'Salsa', 'Miel', 'Pasta', 'Arroz', 'Granola'],
  'Herramientas': ['Martillo', 'Destornillador', 'Taladro', 'Llave inglesa', 'Sierra', 'Nivel', 'Cinta métrica', 'Pinza', 'Lijadora', 'Cúter'],
  'Libros': ['Novela', 'Diccionario', 'Atlas', 'Recetario', 'Manual técnico', 'Cuaderno', 'Agenda', 'Enciclopedia', 'Cómic', 'Guía de viaje'],
  'Belleza': ['Crema hidratante', 'Shampoo', 'Perfume', 'Labial', 'Sérum', 'Mascarilla', 'Tónico', 'Protector solar', 'Esmalte', 'Jabón'],
  'Automotriz': ['Aceite de motor', 'Filtro de aire', 'Batería', 'Llantas', 'Espejo retrovisor', 'Escobilla', 'Faro', 'Alarma', 'Alfombrilla', 'Limpiador'],
};

function randomDate(start: Date, end: Date): string {
  const date = new Date(start.getTime() + Math.random() * (end.getTime() - start.getTime()));
  return date.toISOString().split('T')[0];
}

function generateSKU(categoria: string, index: number): string {
  const prefix = categoria.substring(0, 3).toUpperCase().replace(/[^A-Z]/g, 'X');
  return `${prefix}-${String(index).padStart(5, '0')}`;
}

export function seed(): void {
  createSchema();

  const count = (db.prepare('SELECT COUNT(*) as count FROM productos').get() as { count: number }).count;
  if (count > 0) {
    console.log(`Database already has ${count} products. Skipping seed.`);
    return;
  }

  const insert = db.prepare(`
    INSERT INTO productos (nombre, sku, ultima_actualizacion, stock, categoria)
    VALUES (@nombre, @sku, @ultima_actualizacion, @stock, @categoria)
  `);

  const insertMany = db.transaction((products: Array<{
    nombre: string;
    sku: string;
    ultima_actualizacion: string;
    stock: number;
    categoria: string;
  }>) => {
    for (const product of products) {
      insert.run(product);
    }
  });

  const products = [];
  const startDate = new Date('2023-01-01');
  const endDate = new Date('2026-04-01');

  for (let i = 1; i <= 100; i++) {
    const categoria = categorias[(i - 1) % categorias.length];
    const nombres = prefijos[categoria];
    const nombre = nombres[(i - 1) % nombres.length];

    products.push({
      nombre: `${nombre} ${Math.floor(Math.random() * 900) + 100}`,
      sku: generateSKU(categoria, i),
      ultima_actualizacion: randomDate(startDate, endDate),
      stock: Math.floor(Math.random() * 501),
      categoria,
    });
  }

  insertMany(products);
  console.log('Seeded 100 products into the database.');
}
