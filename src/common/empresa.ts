// A plataforma tem uma única empresa. O ID dela vem da variável EMPRESA_ID
// (Infisical/.env); se não existir, usa 1.
export function idDaEmpresa(): number {
  const id = Number(process.env.EMPRESA_ID ?? 1);
  return Number.isInteger(id) && id > 0 ? id : 1;
}
