import { Controller, Get } from '@nestjs/common';
import { CatalogService } from './catalog.service.js';
import type { Catalog } from './catalog.types.js';

@Controller('catalog')
export class CatalogController {
  constructor(private readonly catalog: CatalogService) {}

  @Get()
  getCatalog(): Catalog {
    return this.catalog.getCatalog();
  }
}
