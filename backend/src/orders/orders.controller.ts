// backend/src/orders/orders.controller.ts

import { Controller, Get, Post, Body, Param, UseGuards, ParseIntPipe } from '@nestjs/common';
import { OrdersService } from './orders.service';
import { CreateOrderDto } from './dto/create-order.dto';
import { AuthGuard } from '@nestjs/passport';

@Controller('orders')
export class OrdersController {
  constructor(private readonly ordersService: OrdersService) {}

  // --- Ruta de Creación (Privada) ---
  @UseGuards(AuthGuard('jwt')) 
  @Post() 
  create(@Body() createOrderDto: CreateOrderDto) {
    return this.ordersService.create(createOrderDto);
  }

  // --- Rutas de Lectura ---

  // 1. NUEVO ENDPOINT: Estadísticas (Debe ir ANTES de :id)
  @UseGuards(AuthGuard('jwt'))
  @Get('stats') // GET /api/orders/stats
  getStats() {
    return this.ordersService.getDashboardStats();
  }

  @UseGuards(AuthGuard('jwt')) 
  @Get() // GET /api/orders
  findAll() {
    return this.ordersService.findAll();
  }

  // 2. Endpoint dinámico (Este atrapa cualquier cosa que parezca un ID)
  @UseGuards(AuthGuard('jwt')) 
  @Get(':id') // GET /api/orders/:id
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.ordersService.findOne(id);
  }
}