import { Controller, Post, Body, Get, UseGuards, Request } from '@nestjs/common';
import { AuthService } from './auth.service';
import { CreateAuthDto } from './dto/create-auth.dto';
import { LoginAuthDto } from './dto/login-auth.dto';
import { AuthGuard } from '@nestjs/passport'; // <--- Importante

@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Post('register')
  register(@Body() createAuthDto: CreateAuthDto) {
    return this.authService.register(createAuthDto);
  }

  @Post('login')
  login(@Body() loginAuthDto: LoginAuthDto) {
    return this.authService.login(loginAuthDto);
  }

  // --- NUEVA RUTA PROTEGIDA ---
  @UseGuards(AuthGuard('jwt')) // 1. Bloquea si no hay token válido
  @Get('me')
  getProfile(@Request() req) {
    // 2. Devuelve lo que la estrategia decodificó (userId y email)
    return req.user;
  }
}