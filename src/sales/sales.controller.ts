import { Body, Controller, Post } from '@nestjs/common';
import { type CreateSale, createSaleSchema } from './sales.schemas.js';
import { SalesService } from './sales.service.js';

@Controller('sales')
export class SalesController {
  constructor(private readonly sales: SalesService) {}

  @Post()
  create(@Body({ schema: createSaleSchema }) sale: CreateSale): { id: number } {
    return { id: this.sales.addSale(sale) };
  }
}
