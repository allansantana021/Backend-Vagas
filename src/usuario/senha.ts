import { randomBytes, scrypt, timingSafeEqual } from 'crypto';

/**
 * Hash de senha com scrypt (nativo do Node, sem dependência extra).
 *
 * Formato (43 caracteres, cabe na coluna senha_usuario VARCHAR(45)):
 *   base64url(salt de 8 bytes) [11 chars] + base64url(chave de 24 bytes) [32 chars]
 */
const TAMANHO_SALT = 8;
const TAMANHO_CHAVE = 24;
const TAMANHO_SALT_B64 = 11;

function derivar(senha: string, salt: Buffer): Promise<Buffer> {
  return new Promise((resolve, reject) =>
    scrypt(senha, salt, TAMANHO_CHAVE, (erro, chave) =>
      erro ? reject(erro) : resolve(chave),
    ),
  );
}

export async function gerarHashSenha(senha: string): Promise<string> {
  const salt = randomBytes(TAMANHO_SALT);
  const chave = await derivar(senha, salt);
  return salt.toString('base64url') + chave.toString('base64url');
}

export async function conferirSenha(
  senha: string,
  hashGuardado: string | null | undefined,
): Promise<boolean> {
  if (!hashGuardado || hashGuardado.length <= TAMANHO_SALT_B64) return false;
  const salt = Buffer.from(hashGuardado.slice(0, TAMANHO_SALT_B64), 'base64url');
  const esperado = Buffer.from(hashGuardado.slice(TAMANHO_SALT_B64), 'base64url');
  if (salt.length !== TAMANHO_SALT || esperado.length !== TAMANHO_CHAVE) {
    return false;
  }
  const obtido = await derivar(senha, salt);
  return timingSafeEqual(obtido, esperado);
}
