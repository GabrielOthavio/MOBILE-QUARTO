import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { MovimentacoesModule } from './movimentacoes/movimentacoes.module';
import { PrismaModule } from './prisma/prisma.module';
import { ProdutosModule } from './produtos/produtos.module';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    PrismaModule,
    ProdutosModule,
    MovimentacoesModule,
  ],
})
export class AppModule {}
