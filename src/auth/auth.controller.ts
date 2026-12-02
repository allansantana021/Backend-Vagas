import { Body, Controller, HttpCode, Post } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { AuthService } from './auth.service';
import { LoginDto } from './login.dto';
import { Publico } from './publico.decorator';

@ApiTags('auth')
@Controller('auth')
export class AuthController {
  constructor(private readonly servico: AuthService) {}

  @Publico()
  @Post('login')
  @HttpCode(200)
  login(@Body() dto: LoginDto) {
    return this.servico.login(dto);
  }
}
