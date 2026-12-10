import {
  BadRequestException,
  Body,
  Controller,
  Delete,
  Get,
  Param,
  ParseIntPipe,
  Post,
} from '@nestjs/common';
import {
  ApiBadRequestResponse,
  ApiConflictResponse,
  ApiCreatedResponse,
  ApiNotFoundResponse,
  ApiOkResponse,
  ApiOperation,
  ApiTags,
} from '@nestjs/swagger';
import { CreateProdutoDto } from './dto/create-produto.dto';
import { ProdutosService } from './produtos.service';

// Converte o :id da URL para número; se não for numérico, responde 400.
const idPipe = new ParseIntPipe({
  exceptionFactory: () =>
    new BadRequestException('O id deve ser um número inteiro'),
});

@ApiTags('produtos')
@Controller('produtos')
export class ProdutosController {
  constructor(private readonly produtosService: ProdutosService) {}

  @Get()
  @ApiOperation({ summary: 'Lista os produtos ordenados por nome' })
  @ApiOkResponse({ description: 'Produtos, cada um com a sua categoria' })
  findAll() {
    return this.produtosService.findAll();
  }

  @Get(':id')
  @ApiOperation({ summary: 'Busca um produto pelo id' })
  @ApiOkResponse({ description: 'Produto com a sua categoria' })
  @ApiBadRequestResponse({ description: 'O id não é numérico' })
  @ApiNotFoundResponse({ description: 'Produto não encontrado' })
  findOne(@Param('id', idPipe) id: number) {
    return this.produtosService.findOne(id);
  }

  @Post()
  @ApiOperation({ summary: 'Cadastra um produto' })
  @ApiCreatedResponse({ description: 'Produto criado, com a sua categoria' })
  @ApiBadRequestResponse({ description: 'Dados inválidos' })
  @ApiNotFoundResponse({ description: 'Categoria não encontrada' })
  create(@Body() dto: CreateProdutoDto) {
    return this.produtosService.create(dto);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Remove um produto sem movimentações' })
  @ApiOkResponse({ description: 'Produto removido' })
  @ApiBadRequestResponse({ description: 'O id não é numérico' })
  @ApiNotFoundResponse({ description: 'Produto não encontrado' })
  @ApiConflictResponse({
    description: 'O produto possui movimentações registradas',
  })
  remove(@Param('id', idPipe) id: number) {
    return this.produtosService.remove(id);
  }
}
