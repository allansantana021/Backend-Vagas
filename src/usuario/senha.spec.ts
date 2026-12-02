import { conferirSenha, gerarHashSenha } from './senha';

describe('hash de senha', () => {
  it('gera hash que cabe em VARCHAR(45) e confere a senha correta', async () => {
    const hash = await gerarHashSenha('senha123');
    expect(hash.length).toBeLessThanOrEqual(45);
    expect(hash).not.toContain('senha123');
    expect(await conferirSenha('senha123', hash)).toBe(true);
  });

  it('rejeita senha errada e hash inválido', async () => {
    const hash = await gerarHashSenha('senha123');
    expect(await conferirSenha('outra', hash)).toBe(false);
    expect(await conferirSenha('senha123', null)).toBe(false);
    expect(await conferirSenha('senha123', 'texto-puro')).toBe(false);
  });

  it('gera hashes diferentes para a mesma senha (salt aleatório)', async () => {
    expect(await gerarHashSenha('abc123')).not.toBe(await gerarHashSenha('abc123'));
  });
});
