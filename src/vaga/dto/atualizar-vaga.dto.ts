import { PartialType } from '@nestjs/swagger';
import { CriarVagaDto } from './criar-vaga.dto';

// Empresa e recrutador da vaga não mudam; o status muda só pelas rotas de fluxo.
export class AtualizarVagaDto extends PartialType(CriarVagaDto) {}
