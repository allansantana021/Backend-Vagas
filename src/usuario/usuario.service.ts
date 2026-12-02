import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { AtualizarUsuarioDto } from './dto/atualizar-usuario.dto';
import { CriarUsuarioDto } from './dto/criar-usuario.dto';
import { conferirSenha, gerarHashSenha } from './senha';

// Nunca devolver a senha (nem o hash) nas respostas da API.
const CAMPOS_PUBLICOS = { id: true, nome: true, email: true } as const;

@Injectable()
export class UsuarioService {
  constructor(private readonly prisma: PrismaService) {}

  private async garantirEmailLivre(email: string, ignorarId?: number) {
    // A coluna não tem índice UNIQUE no banco, então a checagem é feita aqui.
    const existente = await this.prisma.usuario.findFirst({
      where: { email },
      select: { id: true },
    });
    if (existente && existente.id !== ignorarId) {
      throw new ConflictException('Já existe um usuário com este e-mail');
    }
  }

  async criar(dto: CriarUsuarioDto) {
    await this.garantirEmailLivre(dto.email);
    return this.prisma.usuario.create({
      data: {
        nome: dto.nome,
        email: dto.email,
        senha: await gerarHashSenha(dto.senha),
      },
      select: CAMPOS_PUBLICOS,
    });
  }

  listar() {
    return this.prisma.usuario.findMany({
      select: CAMPOS_PUBLICOS,
      orderBy: { id: 'asc' },
    });
  }

  async buscarPorId(id: number) {
    const usuario = await this.prisma.usuario.findUnique({
      where: { id },
      select: CAMPOS_PUBLICOS,
    });
    if (!usuario) throw new NotFoundException(`Usuário ${id} não encontrado`);
    return usuario;
  }

  async atualizar(id: number, dto: AtualizarUsuarioDto) {
    await this.buscarPorId(id);
    await this.garantirEmailLivre(dto.email, id);
    return this.prisma.usuario.update({
      where: { id },
      data: {
        nome: dto.nome,
        email: dto.email,
        ...(dto.senha ? { senha: await gerarHashSenha(dto.senha) } : {}),
      },
      select: CAMPOS_PUBLICOS,
    });
  }

  async remover(id: number, idDoSolicitante: number) {
    if (id === idDoSolicitante) {
      throw new BadRequestException('Você não pode excluir o próprio usuário');
    }
    await this.buscarPorId(id);
    return this.prisma.usuario.delete({
      where: { id },
      select: CAMPOS_PUBLICOS,
    });
  }

  /** Usado pelo login. Devolve o usuário (sem senha) ou null se e-mail/senha não baterem. */
  async validarCredenciais(email: string, senha: string) {
    const usuario = await this.prisma.usuario.findFirst({ where: { email } });
    // Confere sempre (mesmo sem usuário) para não revelar se o e-mail existe pelo tempo de resposta.
    const ok = await conferirSenha(senha, usuario?.senha);
    if (!usuario || !ok) return null;
    return { id: usuario.id, nome: usuario.nome, email: usuario.email };
  }
}
