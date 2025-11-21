import { IsEmail, IsString } from 'class-validator';

export class LoginAuthDto {
  @IsEmail({}, { message: 'Email inválido' })
  email: string;

  @IsString()
  password: string;
}