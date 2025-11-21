import { Injectable } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  constructor() {
    super({
      // 1. Extraer el token del Header "Authorization: Bearer <token>"
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      ignoreExpiration: false,
      // 2. La misma clave secreta que usamos en el Module
      secretOrKey: 'futura_pass', 
    });
  }

  // 3. Si el token es válido, NestJS ejecuta esto automáticamente
  async validate(payload: any) {
    // Lo que retornes aquí se inyectará en "request.user"
    return { userId: payload.sub, email: payload.email };
  }
}