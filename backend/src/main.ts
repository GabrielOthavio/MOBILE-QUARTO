import {
  BadRequestException,
  ValidationError,
  ValidationPipe,
} from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { AppModule } from './app.module';

// Junta as mensagens de erro dos DTOs em uma lista. A mensagem de campo não
// permitido vem do class-validator em inglês, então ela é traduzida aqui.
function mensagensDeValidacao(erros: ValidationError[]): string[] {
  return erros.flatMap((erro) =>
    Object.entries(erro.constraints ?? {}).map(([regra, mensagem]) =>
      regra === 'whitelistValidation'
        ? `O campo ${erro.property} não é permitido`
        : mensagem,
    ),
  );
}

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true, // ignora campos que não estão no DTO...
      forbidNonWhitelisted: true, // ...e responde 400 se algum for enviado
      transform: true, // entrega ao controller uma instância do DTO
      stopAtFirstError: true, // uma mensagem por campo
      exceptionFactory: (erros) =>
        new BadRequestException(mensagensDeValidacao(erros)),
    }),
  );

  const config = new DocumentBuilder()
    .setTitle('App Estoque API')
    .setDescription('API do sistema de controle de estoque')
    .setVersion('1.0')
    .addTag('produtos', 'Cadastro, consulta e remoção de produtos')
    .addTag('movimentacoes', 'Entradas e saídas de estoque')
    .build();
  SwaggerModule.setup('api', app, SwaggerModule.createDocument(app, config));

  await app.listen(process.env.PORT ?? 3000);
}
void bootstrap();
