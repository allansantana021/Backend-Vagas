import { SetMetadata } from '@nestjs/common';

export const CHAVE_PUBLICO = 'publico';

// Marca a rota como pública: o JwtAuthGuard global não exige token (ex.: login).
export const Publico = () => SetMetadata(CHAVE_PUBLICO, true);
