// Popula as tabelas de apoio (status, area, nivel) para que seja possível criar vagas.
// Rodar com: npm run seed
import 'dotenv/config';
import { PrismaMariaDb } from '@prisma/adapter-mariadb';
import { PrismaClient } from '../src/generated/prisma/client';

// Prisma 7: o client gerado em src/generated precisa do adapter do MySQL/MariaDB
const prisma = new PrismaClient({
  adapter: new PrismaMariaDb(process.env.DATABASE_URL!),
});

// Cria só o que ainda não existe (procura pelo nome); nunca sobrescreve dados da escola.
// Os IDs não são AUTO_INCREMENT no banco, então o próximo ID é calculado aqui.
// eslint-disable-next-line @typescript-eslint/no-explicit-any
async function garantir(delegate: any, nome: string, extra: object) {
  const existente = await delegate.findFirst({ where: { nome } });
  if (existente) return existente;
  const { _max } = await delegate.aggregate({ _max: { id: true } });
  return delegate.create({ data: { id: (_max.id ?? 0) + 1, nome, ...extra } });
}

async function main() {
  const status = [
    { nome: 'Pendente', descricao: 'Aguardando moderação' },
    { nome: 'Ativa', descricao: 'Vaga publicada e aberta a candidaturas' },
    { nome: 'Pausada', descricao: 'Vaga temporariamente suspensa' },
    { nome: 'Encerrada', descricao: 'Vaga finalizada' },
    { nome: 'Rejeitada', descricao: 'Reprovada na moderação' },
  ];
  const areas = ['Tecnologia', 'Design', 'Dados', 'Marketing'];
  const niveis = ['Estágio', 'Júnior', 'Pleno', 'Sênior'];

  for (const { nome, descricao } of status) {
    await garantir(prisma.status, nome, { descricao });
  }
  for (const nome of areas) await garantir(prisma.area, nome, { status: 1 });
  for (const nome of niveis) await garantir(prisma.nivel, nome, { status: 1 });
  console.log('Seed concluído: status, áreas e níveis garantidos.');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
