import { VagaService } from '../vaga/vaga.service';
import { PublicadorEventos } from './publicador-eventos.service';

const empresa10 = { id: 10, papel: 'empresa' as const, empresaId: 10 };

describe('Publicação de eventos (RabbitMQ simulado)', () => {
  let eventos: { publicar: jest.Mock };

  beforeEach(() => {
    eventos = { publicar: jest.fn() };
  });

  it('publica vaga.criada ao criar uma vaga', async () => {
    const prisma: any = {
      status: {
        findFirst: jest.fn().mockResolvedValue({ id: 1, nome: 'Pendente' }),
      },
      vaga: {
        aggregate: jest.fn().mockResolvedValue({ _max: { id: null } }),
        create: jest.fn((args) => Promise.resolve({ id: 5, ...args.data })),
      },
    };
    const servico = new VagaService(
      prisma,
      eventos as unknown as PublicadorEventos,
    );
    await servico.criar({ titulo: 'Dev Back-end' } as any, empresa10);
    expect(eventos.publicar).toHaveBeenCalledWith(
      'vaga.criada',
      expect.objectContaining({ id: 5, empresaId: 10 }),
    );
  });

  it('não publica nada (e não quebra) se não houver RabbitMQ', () => {
    const publicador = new PublicadorEventos({ get: () => undefined } as any);
    publicador.onModuleInit();
    expect(() => publicador.publicar('vaga.criada', { id: 1 })).not.toThrow();
  });
});
