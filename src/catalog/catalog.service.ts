import { Injectable } from '@nestjs/common';
import { DatabaseService } from '../database/database.service.js';
import type { Catalog, Marketplace, Product } from './catalog.types.js';

/** "Товар  А" и "товар а" для пользователя один товар, а не две очереди FIFO. */
const cleanSpaces = (name: string) => name.trim().replace(/\s+/g, ' ');
const toKey = (name: string) => cleanSpaces(name).toLocaleLowerCase('ru');

@Injectable()
export class CatalogService {
  constructor(private readonly db: DatabaseService) {}

  getCatalog(): Catalog {
    return {
      products: this.db.all<Product>('SELECT id, name FROM products ORDER BY name'),
      marketplaces: this.db.all<Marketplace>('SELECT code, name FROM marketplaces ORDER BY name'),
    };
  }

  findProduct(id: number): Product | undefined {
    return this.db.get<Product>('SELECT id, name FROM products WHERE id = :id', { id });
  }

  findMarketplace(code: string): Marketplace | undefined {
    return this.db.get<Marketplace>('SELECT code, name FROM marketplaces WHERE code = :code', { code });
  }

  findOrCreateProduct(name: string): number {
    // LOWER в SQLite не меняет регистр кириллицы, поэтому сравнение здесь.
    const existing = this.getCatalog().products.find((product) => toKey(product.name) === toKey(name));
    return existing?.id ?? this.db.run('INSERT INTO products (name) VALUES (:name)', { name: cleanSpaces(name) });
  }

  addMarketplace({ code, name }: Marketplace): void {
    this.db.run('INSERT INTO marketplaces (code, name) VALUES (:code, :name)', { code, name });
  }
}
