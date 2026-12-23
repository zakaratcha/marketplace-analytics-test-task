import { Body, Controller, Post } from '@nestjs/common';
import { type CreateReceipt, createReceiptSchema } from './inventory.schemas.js';
import { InventoryService } from './inventory.service.js';

@Controller('receipts')
export class InventoryController {
  constructor(private readonly inventory: InventoryService) {}

  @Post()
  create(@Body({ schema: createReceiptSchema }) receipt: CreateReceipt): { id: number } {
    return { id: this.inventory.addReceipt(receipt) };
  }
}
