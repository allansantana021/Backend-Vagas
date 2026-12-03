/* eslint-disable @typescript-eslint/no-explicit-any */
// No banco da escola os IDs NÃO são AUTO_INCREMENT (e não temos permissão de ALTER).
// Por isso o próximo ID é calculado aqui: maior ID + 1.
// Se dois pedidos simultâneos escolherem o mesmo ID, o banco recusa o segundo (P2002)
// e a gente tenta de novo com o ID seguinte.
const TENTATIVAS = 5;

export async function criarComProximoId(
  delegate: any,
  data: Record<string, unknown>,
  extras: Record<string, unknown> = {},
): Promise<any> {
  for (let tentativa = 1; ; tentativa++) {
    const { _max } = await delegate.aggregate({ _max: { id: true } });
    const id = (_max?.id ?? 0) + 1;
    try {
      return await delegate.create({ data: { ...data, id }, ...extras });
    } catch (erro: any) {
      if (erro?.code === 'P2002' && tentativa < TENTATIVAS) continue;
      throw erro;
    }
  }
}
