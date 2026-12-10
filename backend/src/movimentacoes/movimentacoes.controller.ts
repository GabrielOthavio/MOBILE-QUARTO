import { Body, Controller, Get, Post } from '@nestjs/common';
import {
  ApiBadRequestResponse,
  ApiCreatedResponse,
  ApiNotFoundResponse,
  ApiOkResponse,
  ApiOperation,
  ApiTags,
} from '@nestjs/swagger';
import { CreateMovimentacaoDto } from './dto/create-movimentacao.dto';
import { MovimentacoesService } from './movimentacoes.service';

@ApiTags('movimentacoes')
@Controller('movimentacoes')
export class MovimentacoesController {
  constructor(private readonly movimentacoesService: MovimentacoesService) {}

  @Get()
  @ApiOperation({
    summary: 'Lista o histórico, da mais recente para a mais antiga',
  })
  @ApiOkResponse({
    description: 'Movimentações, cada uma com o produto e a categoria dele',
  })
  findAll() {
    return this.movimentacoesService.findAll();
  }

  @Post()
  @ApiOperation({
    summary: 'Registra uma entrada ou saída e atualiza o estoque do produto',
  })
  @ApiCreatedResponse({
    description: 'Movimentação criada, com o produto já com o estoque novo',
  })
  @ApiBadRequestResponse({
    description: 'Dados inválidos ou estoque insuficiente para a saída',
  })
  @ApiNotFoundResponse({ description: 'Produto não encontrado' })
  create(@Body() dto: CreateMovimentacaoDto) {
    return this.movimentacoesService.create(dto);
  }
}
