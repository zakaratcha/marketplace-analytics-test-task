import { Body, Controller, Headers, Post } from '@nestjs/common';
import { IdempotencyService } from '../database/idempotency.service.js';
import { type CreateSale, createSaleSchema } from './sales.schemas.js';
import { SalesService } from './sales.service.js';

@Controller('sales')
export class SalesController {
  constructor(
    private readonly sales: SalesService,
    private readonly idempotency: IdempotencyService,
  ) {}

  @Post()
  create(
    @Body({ schema: createSaleSchema }) sale: CreateSale,
    @Headers('idempotency-key') key?: string,
  ): { id: number } {
    return { id: this.idempotency.once(key, sale, () => this.sales.addSale(sale)) };
  }
}
