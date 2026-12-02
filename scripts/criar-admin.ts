// Cria (ou atualiza a senha de) um usuário admin direto no banco.
// Necessário para o PRIMEIRO acesso, já que POST /usuarios exige um admin logado.
// Uso:  npm run admin:criar -- "Nome" email@empresa.com senha123
//       npm run admin:criar:infisical -- "Nome" email@empresa.com senha123
import 'dotenv/config';
import { PrismaMariaDb } from '@prisma/adapter-mariadb';
import { PrismaClient } from '../src/generated/prisma/client';
import { gerarHashSenha } from '../src/usuario/senha';

async function main() {
  const [nome, emailBruto, senha] = process.argv.slice(2);
  const email = emailBruto?.trim().toLowerCase();

  if (!nome || !email || !senha) {
    console.error('Uso: npm run admin:criar -- "Nome" email@empresa.com senha');
    process.exit(1);
  }
  if (nome.length > 45 || email.length > 45 || senha.length < 6) {
    console.error('Nome/e-mail até 45 caracteres e senha com 6+ caracteres.');
    process.exit(1);
  }
  if (!process.env.DATABASE_URL) {
    console.error('DATABASE_URL não definido (use o Infisical ou o arquivo .env).');
    process.exit(1);
  }

  const prisma = new PrismaClient({
    adapter: new PrismaMariaDb(process.env.DATABASE_URL),
  });
  try {
    const senhaHash = await gerarHashSenha(senha);
    const existente = await prisma.usuario.findFirst({ where: { email } });
    if (existente) {
      await prisma.usuario.update({
        where: { id: existente.id },
        data: { nome, senha: senhaHash },
      });
      console.log(`Usuário ${email} já existia: nome e senha atualizados (id ${existente.id}).`);
    } else {
      const novo = await prisma.usuario.create({
        data: { nome, email, senha: senhaHash },
      });
      console.log(`Admin criado: ${email} (id ${novo.id}).`);
    }
  } finally {
    await prisma.$disconnect();
  }
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
