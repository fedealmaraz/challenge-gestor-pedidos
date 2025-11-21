import { Injectable, BadRequestException, NotFoundException } from '@nestjs/common';
import { CreateProductDto } from './dto/create-product.dto';
import { UpdateProductDto } from './dto/update-product.dto';
import { PrismaService } from '../prisma/prisma.service';
import { Prisma } from '@prisma/client';

@Injectable()
export class ProductsService {
  constructor(private prisma: PrismaService) {}

  // =================================================================
  // LECTURA (READ)
  // =================================================================

  async findAll() {
    return this.prisma.product.findMany();
  }

  async findOne(id: number) {
    const product = await this.prisma.product.findUnique({
      where: { id },
    });

    if (!product) {
      throw new NotFoundException(`Producto con ID #${id} no encontrado.`);
    }

    return product;
  }

  // =================================================================
  // CREACIÓN (CREATE) (Lógica ya implementada)
  // =================================================================

  async create(createProductDto: CreateProductDto) {
    try {
      const product = await this.prisma.product.create({
        data: {
          ...createProductDto,
          price: new Prisma.Decimal(createProductDto.price),
        },
      });
      return product;
    } catch (error) {
      if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2002') {
        throw new BadRequestException('El SKU del producto ya existe. Debe ser único.');
      }
      throw error;
    }
  }

  // =================================================================
  // ACTUALIZACIÓN (UPDATE)
  // =================================================================

  async update(id: number, updateProductDto: UpdateProductDto) {
    // 1. Verificar existencia del producto antes de actualizar
    await this.findOne(id); // Si no existe, lanza NotFoundException

    try {
      return await this.prisma.product.update({
        where: { id },
        data: {
          ...updateProductDto,
          // Solo actualizamos el precio si viene en el DTO, y lo convertimos a Decimal
          price: updateProductDto.price !== undefined 
            ? new Prisma.Decimal(updateProductDto.price) 
            : undefined,
        },
      });
    } catch (error) {
      // Manejar error de SKU único en caso de cambio
      if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2002') {
        throw new BadRequestException('El SKU que intentas usar ya existe.');
      }
      throw error;
    }
  }

  // =================================================================
  // ELIMINACIÓN (DELETE)
  // =================================================================

  async remove(id: number) {
    // 1. Verificar existencia antes de eliminar (para devolver 404 si no existe)
    await this.findOne(id); 

    await this.prisma.product.delete({
      where: { id },
    });
    
    // Devolver un mensaje de éxito sin contenido (Status 204 No Content)
    return { message: `Producto con ID #${id} eliminado exitosamente.` };
  }
}