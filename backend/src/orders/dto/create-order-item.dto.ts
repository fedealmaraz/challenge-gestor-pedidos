import { IsNumber, IsPositive } from 'class-validator';

export class CreateOrderItemDto {
  @IsNumber({}, { message: 'El ID del producto debe ser numérico.' })
  productId: number;

  @IsNumber({}, { message: 'La cantidad debe ser numérica.' })
  @IsPositive({ message: 'La cantidad debe ser mayor a cero.' })
  qty: number;
}