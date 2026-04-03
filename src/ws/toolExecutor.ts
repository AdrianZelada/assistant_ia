import db from '../db/database';
import type { ProductFilter } from './tools';

interface Product {
  id: number;
  nombre: string;
  sku: string;
  ultima_actualizacion: string;
  stock: number;
  categoria: string;
}

export interface ToolResult {
  products: Product[];
  count: number;
}

export function executeGetProducts(): ToolResult {
  const products = db.prepare('SELECT * FROM productos ORDER BY id ASC').all() as Product[];
  return { products, count: products.length };
}

export function executeFilterProducts(filters: ProductFilter[]): ToolResult {
  const conditions: string[] = [];
  const params: (string | number)[] = [];

  for (const filter of filters) {
    const { field, operator, value, min, max } = filter;

    switch (operator) {
      case 'equals':
        conditions.push(`LOWER(${field}) = LOWER(?)`);
        params.push(String(value));
        break;

      case 'contains':
        conditions.push(`LOWER(${field}) LIKE LOWER(?)`);
        params.push(`%${String(value)}%`);
        break;

      case 'gte':
        conditions.push(`${field} >= ?`);
        params.push(value as string | number);
        break;

      case 'lte':
        conditions.push(`${field} <= ?`);
        params.push(value as string | number);
        break;

      case 'between':
        conditions.push(`${field} >= ? AND ${field} <= ?`);
        params.push(min as number, max as number);
        break;
    }
  }

  const where = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';
  const sql = `SELECT * FROM productos ${where} ORDER BY id ASC`;
  const products = db.prepare(sql).all(...params) as Product[];

  return { products, count: products.length };
}

export function executeTool(
  name: string,
  input: Record<string, unknown>,
): ToolResult {
  if (name === 'get_products') {
    return executeGetProducts();
  }

  if (name === 'filter_products') {
    const filters = (input.filters ?? []) as ProductFilter[];
    return executeFilterProducts(filters);
  }

  throw new Error(`Unknown tool: ${name}`);
}
