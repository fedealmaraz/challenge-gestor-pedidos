import { IsNumber, IsNotEmpty, ValidateNested, ArrayMinSize } from 'class-validator';
import { Type } from 'class-transformer';
import { CreateOrderItemDto } from './create-order-item.dto';

export class CreateOrderDto {
  @IsNumber({}, { message: 'El ID del cliente debe ser numérico.' })
  @IsNotEmpty({ message: 'El ID del cliente es obligatorio.' })
  customerId: number;

  @ValidateNested({ each: true }) // Permite validar cada elemento del array
  @ArrayMinSize(1, { message: 'El pedido debe contener al menos un item.' })
  @Type(() => CreateOrderItemDto) // Importante: Permite a `class-transformer` saber que son objetos de tipo CreateOrderItemDto
  items: CreateOrderItemDto[];
}