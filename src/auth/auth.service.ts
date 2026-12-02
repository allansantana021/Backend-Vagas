import { Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { UsuarioService } from '../usuario/usuario.service';
import { LoginDto } from './login.dto';

@Injectable()
export class AuthService {
  constructor(
    private readonly usuarios: UsuarioService,
    private readonly jwt: JwtService,
  ) {}

  async login(dto: LoginDto) {
    const usuario = await this.usuarios.validarCredenciais(dto.email, dto.senha);
    if (!usuario) throw new UnauthorizedException('E-mail ou senha inválidos');

    // Todo usuário da tabela "usuario" é admin. Payload no formato que o JwtAuthGuard espera.
    const accessToken = await this.jwt.signAsync(
      { sub: usuario.id, papel: 'admin' },
      { expiresIn: '8h' },
    );
    return { accessToken, tokenType: 'Bearer', expiresIn: '8h', usuario };
  }
}
