import { ApiPropertyOptional, OmitType } from '@nestjs/swagger';
import { IsOptional, IsString, MaxLength, MinLength } from 'class-validator';
import { CriarUsuarioDto } from './criar-usuario.dto';

// PUT: nome e e-mail são obrigatórios; a senha só é trocada se for enviada.
export class AtualizarUsuarioDto extends OmitType(CriarUsuarioDto, [
  'senha',
] as const) {
  @ApiPropertyOptional({
    minLength: 6,
    description: 'Envie só para trocar a senha',
  })
  @IsOptional()
  @IsString()
  @MinLength(6)
  @MaxLength(72)
  senha?: string;
}
