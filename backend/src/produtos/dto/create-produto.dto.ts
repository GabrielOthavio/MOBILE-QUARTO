import { ApiProperty } from '@nestjs/swagger';
import { Transform } from 'class-transformer';
import {
  IsDefined,
  IsInt,
  IsNumber,
  IsPositive,
  IsString,
  Min,
  MinLength,
} from 'class-validator';

// O ValidationPipe (main.ts) para no primeiro erro de cada campo. O
// @IsDefined é testado antes de tudo e os outros de baixo para cima, por isso
// a checagem de tipo fica logo acima do campo: assim "6" (texto) recebe
// "deve ser um número", e não "maior que zero".
export class CreateProdutoDto {
  @ApiProperty({
    description: 'Nome do produto (mínimo 2 caracteres)',
    example: 'Suco de Uva',
    minLength: 2,
  })
  // Remove espaços das pontas, para que "  " não conte como nome.
  @Transform(({ value }: { value: unknown }) =>
    typeof value === 'string' ? value.trim() : value,
  )
  @IsDefined({ message: 'O nome é obrigatório' })
  @MinLength(2, { message: 'O nome deve ter no mínimo 2 caracteres' })
  @IsString({ message: 'O nome deve ser um texto' })
  nome: string;

  @ApiProperty({
    description: 'Preço unitário em reais (maior que zero)',
    example: 6,
  })
  @IsDefined({ message: 'O preço é obrigatório' })
  @IsPositive({ message: 'O preço deve ser maior que zero' })
  @IsNumber({}, { message: 'O preço deve ser um número' })
  preco: number;

  @ApiProperty({
    description: 'Quantidade inicial em estoque (inteiro, zero ou mais)',
    example: 10,
    type: 'integer',
    minimum: 0,
  })
  @IsDefined({ message: 'A quantidade é obrigatória' })
  @Min(0, { message: 'A quantidade não pode ser negativa' })
  @IsInt({ message: 'A quantidade deve ser um número inteiro' })
  quantidade: number;

  @ApiProperty({
    description: 'ID de uma categoria cadastrada',
    example: 1,
    type: 'integer',
  })
  @IsDefined({ message: 'O categoriaId é obrigatório' })
  @IsInt({ message: 'O categoriaId deve ser um número inteiro' })
  categoriaId: number;
}
