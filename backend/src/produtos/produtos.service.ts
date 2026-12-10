import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateProdutoDto } from './dto/create-produto.dto';

// Todo produto devolvido pela API leva a categoria junto ({ id, nome }),
// como o tipo Produto do frontend espera.
const comCategoria = { categoria: true } as const;

@Injectable()
export class ProdutosService {
  constructor(private readonly prisma: PrismaService) {}

  findAll() {
    return this.prisma.produto.findMany({
      orderBy: { nome: 'asc' },
      include: comCategoria,
    });
  }

  async findOne(id: number) {
    const produto = await this.prisma.produto.findUnique({
      where: { id },
      include: comCategoria,
    });

    if (!produto) {
      throw new NotFoundException(`Produto ${id} não encontrado`);
    }
    return produto;
  }

  async create(dto: CreateProdutoDto) {
    const categoria = await this.prisma.categoria.findUnique({
      where: { id: dto.categoriaId },
    });

    if (!categoria) {
      throw new NotFoundException(
        `Categoria ${dto.categoriaId} não encontrada`,
      );
    }

    return this.prisma.produto.create({
      data: {
        nome: dto.nome,
        preco: dto.preco,
        quantidade: dto.quantidade,
        categoriaId: dto.categoriaId,
      },
      include: comCategoria,
    });
  }

  async remove(id: number) {
    await this.findOne(id); // 404 se não existir

    const movimentacoes = await this.prisma.movimentacao.count({
      where: { produtoId: id },
    });

    if (movimentacoes > 0) {
      throw new ConflictException(
        `O produto ${id} possui movimentações registradas e não pode ser removido`,
      );
    }

    return this.prisma.produto.delete({
      where: { id },
      include: comCategoria,
    });
  }
}
