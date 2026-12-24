import { Body, Controller, Headers, Post } from '@nestjs/common';
import { IdempotencyService } from '../database/idempotency.service.js';
import { type CreateReceipt, createReceiptSchema } from './inventory.schemas.js';
import { InventoryService } from './inventory.service.js';

@Controller('receipts')
export class InventoryController {
  constructor(
    private readonly inventory: InventoryService,
    private readonly idempotency: IdempotencyService,
  ) {}

  @Post()
  create(
    @Body({ schema: createReceiptSchema }) receipt: CreateReceipt,
    @Headers('idempotency-key') key?: string,
  ): { id: number } {
    return { id: this.idempotency.once(key, receipt, () => this.inventory.addReceipt(receipt)) };
  }
}
