import { Injectable, OnModuleDestroy } from '@nestjs/common';
import { join } from 'node:path';
import { DatabaseSync } from 'node:sqlite';

@Injectable()
export class ShopDatabase implements OnModuleDestroy {
  readonly db = new DatabaseSync(process.env.SHOP_DB ?? join(__dirname, '../../shopease.sqlite'));

  constructor() {
    this.db.exec(`
      CREATE TABLE IF NOT EXISTS users (
        id INTEGER PRIMARY KEY,
        fullName TEXT NOT NULL,
        email TEXT NOT NULL UNIQUE,
        passwordHash TEXT NOT NULL
      );
      CREATE TABLE IF NOT EXISTS carts (
        id TEXT PRIMARY KEY,
        version INTEGER NOT NULL,
        items TEXT NOT NULL
      );
      CREATE TABLE IF NOT EXISTS orders (
        id INTEGER PRIMARY KEY,
        delivery TEXT NOT NULL,
        cart TEXT NOT NULL,
        createdAt TEXT DEFAULT CURRENT_TIMESTAMP
      );
    `);
  }

  onModuleDestroy(): void {
    this.db.close();
  }
}
