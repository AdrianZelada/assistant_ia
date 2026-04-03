import db from './database';

export function createSchema(): void {
  db.exec(`
    CREATE TABLE IF NOT EXISTS productos (
      id                  INTEGER PRIMARY KEY AUTOINCREMENT,
      nombre              TEXT    NOT NULL,
      sku                 TEXT    NOT NULL UNIQUE,
      ultima_actualizacion TEXT   NOT NULL,
      stock               INTEGER NOT NULL,
      categoria           TEXT    NOT NULL
    )
  `);
}
