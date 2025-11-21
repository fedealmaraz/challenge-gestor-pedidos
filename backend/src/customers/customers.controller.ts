import { Controller, Get, Post, Body, Patch, Param, Delete, UseGuards, ParseIntPipe } from '@nestjs/common';
import { CustomersService } from './customers.service';
import { CreateCustomerDto } from './dto/create-customer.dto';
import { UpdateCustomerDto } from './dto/update-customer.dto';
import { AuthGuard } from '@nestjs/passport';

@Controller('customers')
export class CustomersController {
  constructor(private readonly customersService: CustomersService) {}

  // Rutas Públicas (no necesitan token)
  
  @Get() // GET /api/customers
  findAll() {
    return this.customersService.findAll();
  }

  @Get(':id') // GET /api/customers/:id
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.customersService.findOne(id);
  }

  // Rutas Privadas (necesitan token)
  
  @UseGuards(AuthGuard('jwt')) 
  @Post() // POST /api/customers
  create(@Body() createCustomerDto: CreateCustomerDto) {
    return this.customersService.create(createCustomerDto);
  }

  @UseGuards(AuthGuard('jwt')) 
  @Patch(':id') // PATCH /api/customers/:id
  update(@Param('id', ParseIntPipe) id: number, @Body() updateCustomerDto: UpdateCustomerDto) {
    return this.customersService.update(id, updateCustomerDto);
  }

  @UseGuards(AuthGuard('jwt')) 
  @Delete(':id') // DELETE /api/customers/:id
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.customersService.remove(id);
  }
}     