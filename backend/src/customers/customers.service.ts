import { Injectable, BadRequestException, NotFoundException } from '@nestjs/common';
import { CreateCustomerDto } from './dto/create-customer.dto';
import { UpdateCustomerDto } from './dto/update-customer.dto';
import { PrismaService } from '../prisma/prisma.service';
import { Prisma } from '@prisma/client';

@Injectable()
export class CustomersService {
  constructor(private prisma: PrismaService) {}

  // =================================================================
  // CREACIÓN (CREATE)
  // =================================================================
  async create(createCustomerDto: CreateCustomerDto) {
    try {
      const customer = await this.prisma.customer.create({
        data: createCustomerDto,
      });
      return customer;
    } catch (error) {
      // Manejar error de email único (código de error P2002 de Prisma)
      if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2002') {
        throw new BadRequestException('El email del cliente ya existe. Debe ser único.');
      }
      throw error;
    }
  }

  // =================================================================
  // LECTURA (READ)
  // =================================================================

  async findAll() {
    return this.prisma.customer.findMany({
      orderBy: { name: 'asc' }, // Ordenar por nombre por defecto
    });
  }

  async findOne(id: number) {
    const customer = await this.prisma.customer.findUnique({
      where: { id },
    });

    if (!customer) {
      throw new NotFoundException(`Cliente con ID #${id} no encontrado.`);
    }

    return customer;
  }

  // =================================================================
  // ACTUALIZACIÓN (UPDATE)
  // =================================================================

  async update(id: number, updateCustomerDto: UpdateCustomerDto) {
    // 1. Verificar existencia
    await this.findOne(id);

    try {
      return await this.prisma.customer.update({
        where: { id },
        data: updateCustomerDto,
      });
    } catch (error) {
      // Manejar error de email único en caso de cambio
      if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2002') {
        throw new BadRequestException('El email que intentas usar ya pertenece a otro cliente.');
      }
      throw error;
    }
  }

  // =================================================================
  // ELIMINACIÓN (DELETE)
  // =================================================================

  async remove(id: number) {
    // 1. Verificar existencia antes de eliminar
    await this.findOne(id);

    await this.prisma.customer.delete({
      where: { id },
    });
    
    return { message: `Cliente con ID #${id} eliminado exitosamente.` };
  }
}