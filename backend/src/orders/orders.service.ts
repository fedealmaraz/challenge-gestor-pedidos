// backend/src/orders/orders.service.ts

import { Injectable, BadRequestException, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateOrderDto } from './dto/create-order.dto';
import { Prisma, OrderStatus, PrismaClient, PrismaPromise } from '@prisma/client';

@Injectable()
export class OrdersService {
  constructor(private prisma: PrismaService) {}

  // =================================================================
  // CREACIÓN DE PEDIDO (La transacción)
  // =================================================================
  async create(createOrderDto: CreateOrderDto) {
    const { customerId, items } = createOrderDto;

    return this.prisma.$transaction(async (tx: PrismaClient) => {
      // 1. Verificar Cliente
      const customer = await tx.customer.findUnique({ where: { id: customerId } });
      if (!customer) {
        throw new NotFoundException(`Cliente con ID #${customerId} no encontrado.`);
      }

      let total = new Prisma.Decimal(0);
      const itemsToCreate: Prisma.OrderItemCreateManyOrderInput[] = []; 
      const stockUpdates: PrismaPromise<any>[] = []; 

      // 2. Procesar y Verificar Items
      for (const itemDto of items) {
        const product = await tx.product.findUnique({
          where: { id: itemDto.productId },
        });

        if (!product) {
          throw new NotFoundException(`Producto con ID #${itemDto.productId} no encontrado.`);
        }

        if (product.stock < itemDto.qty) {
          throw new BadRequestException(`Stock insuficiente para el producto ${product.name}. Stock disponible: ${product.stock}`);
        }

        // 3. Preparar datos y cálculo de total
        const itemPrice = product.price;
        const subtotal = itemPrice.mul(itemDto.qty);
        total = total.add(subtotal);

        itemsToCreate.push({
          productId: product.id,
          qty: itemDto.qty,
          price: itemPrice, 
        });

        // 4. Preparar reducción de stock
        stockUpdates.push(
          tx.product.update({
            where: { id: product.id },
            data: { stock: { decrement: itemDto.qty } },
          }),
        );
      }

      // 5. Crear el Pedido (Order)
      const order = await tx.order.create({
        data: {
          customerId,
          total,
          status: OrderStatus.CONFIRMED, 
          items: {
            create: itemsToCreate,
          },
        },
        include: {
          items: {
            include: { product: true } 
          },
          customer: true,
        },
      });

      // 6. Actualizar Stocks
      await Promise.all(stockUpdates);

      return order; 
    });
  }

  // =================================================================
  // LECTURA DE PEDIDOS (READ)
  // =================================================================
  
  async findAll() {
    return this.prisma.order.findMany({
      include: {
        customer: { select: { name: true } }, 
        items: true,
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  async findOne(id: number) {
    const order = await this.prisma.order.findUnique({
      where: { id },
      include: {
        customer: true,
        items: {
          include: { product: true },
        },
      },
    });

    if (!order) {
      throw new NotFoundException(`Pedido con ID #${id} no encontrado.`);
    }
    return order;
  }

  // =================================================================
  // NUEVO: ESTADÍSTICAS PARA EL DASHBOARD (SOLUCIÓN BUG 2)
  // =================================================================
  async getDashboardStats() {
    // Ejecutamos todas las consultas en paralelo
    const [totalOrders, totalProducts, totalCustomers, totalSalesAgg] = await Promise.all([
      this.prisma.order.count(),
      this.prisma.product.count(),
      this.prisma.customer.count(),
      this.prisma.order.aggregate({
        _sum: {
          total: true,
        },
      }),
    ]);

    // Traer las últimas 5 órdenes para la tabla de "Actividad Reciente"
    const recentOrders = await this.prisma.order.findMany({
      take: 5,
      orderBy: { createdAt: 'desc' },
      include: { customer: true },
    });

    return {
      totalOrders,
      totalProducts,
      totalCustomers,
      totalSales: totalSalesAgg._sum.total || 0,
      recentOrders,
    };
  }
}