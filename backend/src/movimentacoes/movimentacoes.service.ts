import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { TipoMovimentacao } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { CreateMovimentacaoDto } from './dto/create-movimentacao.dto';

// Toda movimentação devolvida pela API leva o produto junto, e o produto leva
// a sua categoria, como o tipo Movimentacao do frontend espera.
const comProduto = { produto: { include: { categoria: true } } } as const;

@Injectable()
export class MovimentacoesService {
  constructor(private readonly prisma: PrismaService) {}

  findAll() {
    return this.prisma.movimentacao.findMany({
      // mais recente primeiro; o id desempata movimentações no mesmo instante
      orderBy: [{ criadoEm: 'desc' }, { id: 'desc' }],
      include: comProduto,
    });
  }

  create(dto: CreateMovimentacaoDto) {
    const { produtoId, tipo, quantidade } = dto;

    // Tudo dentro do $transaction é gravado junto: se qualquer passo lançar
    // um erro, o Prisma desfaz (rollback) o que já tinha sido feito.
    return this.prisma.$transaction(async (tx) => {
      const produto = await tx.produto.findUnique({ where: { id: produtoId } });
      if (!produto) {
        throw new NotFoundException(`Produto ${produtoId} não encontrado`);
      }

      // O banco calcula o novo estoque a partir do valor atual e trava a linha
      // do produto até o fim da transação, então duas saídas ao mesmo tempo
      // não conseguem usar o mesmo saldo.
      const atualizado = await tx.produto.update({
        where: { id: produtoId },
        data: {
          quantidade:
            tipo === TipoMovimentacao.ENTRADA
              ? { increment: quantidade }
              : { decrement: quantidade },
        },
      });

      // Saída maior que o estoque: o erro desfaz a atualização acima.
      if (atualizado.quantidade < 0) {
        const disponivel = atualizado.quantidade + quantidade;
        throw new BadRequestException(
          `Estoque insuficiente. Disponível: ${disponivel}, solicitado: ${quantidade}`,
        );
      }

      // Criada depois da atualização, a movimentação já traz o produto com o
      // estoque novo.
      return tx.movimentacao.create({
        data: { produtoId, tipo, quantidade },
        include: comProduto,
      });
    });
  }
}
