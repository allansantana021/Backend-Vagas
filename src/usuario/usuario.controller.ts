import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  ParseIntPipe,
  Post,
  Put,
} from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { Papeis } from '../auth/roles.decorator';
import { UsuarioAtual } from '../auth/usuario-atual.decorator';
import { Usuario } from '../auth/usuario.interface';
import { AtualizarUsuarioDto } from './dto/atualizar-usuario.dto';
import { CriarUsuarioDto } from './dto/criar-usuario.dto';
import { UsuarioService } from './usuario.service';

// Todos os usuários da tabela "usuario" são administradores.
@ApiTags('usuarios')
@ApiBearerAuth()
@Papeis('admin')
@Controller('usuarios')
export class UsuarioController {
  constructor(private readonly servico: UsuarioService) {}

  @Post()
  criar(@Body() dto: CriarUsuarioDto) {
    return this.servico.criar(dto);
  }

  @Get()
  listar() {
    return this.servico.listar();
  }

  @Get(':id')
  buscarPorId(@Param('id', ParseIntPipe) id: number) {
    return this.servico.buscarPorId(id);
  }

  @Put(':id')
  atualizar(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: AtualizarUsuarioDto,
  ) {
    return this.servico.atualizar(id, dto);
  }

  @Delete(':id')
  remover(
    @Param('id', ParseIntPipe) id: number,
    @UsuarioAtual() solicitante: Usuario,
  ) {
    return this.servico.remover(id, solicitante.id);
  }
}
