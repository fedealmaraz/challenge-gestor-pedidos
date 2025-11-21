import { Controller, Get, Post, Body, Patch, Param, Delete, UseGuards, ParseIntPipe } from '@nestjs/common';
import { ProductsService } from './products.service';
import { CreateProductDto } from './dto/create-product.dto';
import { UpdateProductDto } from './dto/update-product.dto';
import { AuthGuard } from '@nestjs/passport'; 

@Controller('products')
export class ProductsController {
  constructor(private readonly productsService: ProductsService) {}

  // Rutas Públicas (no necesitan token)
  
  @Get() // GET /api/products
  findAll() {
    return this.productsService.findAll();
  }

  @Get(':id') // GET /api/products/:id
  findOne(@Param('id', ParseIntPipe) id: number) {
    // Usamos ParseIntPipe para asegurar que el ID de la URL sea un número
    return this.productsService.findOne(id);
  }

  // Rutas Privadas (necesitan token)
  
  @UseGuards(AuthGuard('jwt')) // Proteger solo este método
  @Post() // POST /api/products
  create(@Body() createProductDto: CreateProductDto) {
    return this.productsService.create(createProductDto);
  }

  @UseGuards(AuthGuard('jwt')) // Proteger solo este método
  @Patch(':id') // PATCH /api/products/:id
  update(@Param('id', ParseIntPipe) id: number, @Body() updateProductDto: UpdateProductDto) {
    return this.productsService.update(id, updateProductDto);
  }

  @UseGuards(AuthGuard('jwt')) // Proteger solo este método
  @Delete(':id') // DELETE /api/products/:id
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.productsService.remove(id);
  }
}