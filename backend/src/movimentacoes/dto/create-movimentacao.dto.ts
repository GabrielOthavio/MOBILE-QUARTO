import { ApiProperty } from '@nestjs/swagger';
import { TipoMovimentacao } from '@prisma/client';
import { IsDefined, IsEnum, IsInt, Min } from 'class-validator';

export class CreateMovimentacaoDto {
  @ApiProperty({
    description: 'ID do produto movimentado',
    example: 2,
    type: 'integer',
  })
  @IsDefined({ message: 'O produtoId é obrigatório' })
  @IsInt({ message: 'O produtoId deve ser um número inteiro' })
  produtoId: number;

  @ApiProperty({
    description: 'ENTRADA soma a quantidade ao estoque; SAIDA subtrai',
    enum: TipoMovimentacao,
    enumName: 'TipoMovimentacao',
    example: TipoMovimentacao.ENTRADA,
  })
  @IsDefined({ message: 'O tipo é obrigatório' })
  @IsEnum(TipoMovimentacao, { message: 'O tipo deve ser ENTRADA ou SAIDA' })
  tipo: TipoMovimentacao;

  @ApiProperty({
    description: 'Quantidade movimentada (inteiro maior que zero)',
    example: 10,
    type: 'integer',
    minimum: 1,
  })
  @IsDefined({ message: 'A quantidade é obrigatória' })
  // Checagem de tipo logo acima do campo: é a primeira a ser testada
  // (veja o comentário em create-produto.dto.ts).
  @Min(1, { message: 'A quantidade deve ser maior que zero' })
  @IsInt({ message: 'A quantidade deve ser um número inteiro' })
  quantidade: number;
}
