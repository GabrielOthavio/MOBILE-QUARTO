# App Estoque — Atividades 01 e 02 (4º bimestre)

Implementação, no **backend** (NestJS + Prisma + PostgreSQL), dos módulos de **Produtos** e **Movimentações** do sistema de controle de estoque.

Projeto-base: [bellincanta/2026DispositivosMoveis — projeto/appEstoque](https://github.com/bellincanta/2026DispositivosMoveis/tree/main/projeto/appEstoque).

```
projeto-appEstoque/
├── docker-compose.yml   # PostgreSQL (estoque-db)
├── backend/             # API NestJS — esta atividade
├── frontend/            # app Expo da atividade anterior (não alterado aqui)
└── docs/prints/         # prints da execução das rotas
```

## Como executar

```bash
docker compose up -d            # sobe o PostgreSQL na porta 5432

cd backend
npm install
cp .env.example .env            # DATABASE_URL apontando para o banco do docker-compose
npx prisma migrate dev
npx prisma db seed
npm run start:dev
```

A API fica em `http://localhost:3000` e a documentação Swagger em **http://localhost:3000/api**.

## Rotas

| Método | Rota | Sucesso | Erros |
|---|---|---|---|
| `GET` | `/produtos` | 200 — produtos ordenados por nome, cada um com a categoria | — |
| `GET` | `/produtos/:id` | 200 — produto com a categoria | 400 id não numérico · 404 produto não existe |
| `POST` | `/produtos` | 201 — produto criado com a categoria | 400 dados inválidos · 404 categoria não existe |
| `DELETE` | `/produtos/:id` | 200 — produto removido | 400 id não numérico · 404 produto não existe · 409 produto com movimentações |
| `GET` | `/movimentacoes` | 200 — histórico da mais recente para a mais antiga, com produto e categoria | — |
| `POST` | `/movimentacoes` | 201 — movimentação criada, com o produto já com o estoque atualizado | 400 dados inválidos ou estoque insuficiente · 404 produto não existe |

As respostas seguem os tipos `Produto` e `Movimentacao` de `frontend/src/types/index.ts`: o produto traz `categoria: { id, nome }`, a movimentação traz `produto` (com a categoria dele) e `criadoEm` em formato ISO.

## O que foi implementado

**Arquivos novos**

- `src/produtos/` — `produtos.module.ts`, `produtos.controller.ts`, `produtos.service.ts`, `dto/create-produto.dto.ts`
- `src/movimentacoes/` — `movimentacoes.module.ts`, `movimentacoes.controller.ts`, `movimentacoes.service.ts`, `dto/create-movimentacao.dto.ts`
- `backend/.env.example` — modelo do `.env` (que não vai para o repositório)

**Arquivos alterados**

- `src/app.module.ts` — registra `PrismaModule`, `ProdutosModule` e `MovimentacoesModule`.
- `src/main.ts` — `ValidationPipe` global e Swagger em `/api`, com as tags `produtos` e `movimentacoes`.
- `backend/.gitignore` — passa a ignorar a pasta `dist`.

`prisma/schema.prisma`, `prisma/seed.ts`, `prisma.config.ts`, as migrations e `src/prisma/` **não foram alterados**; todo acesso ao banco passa pelo `PrismaService`.

**Validação**

- Os DTOs usam `class-validator`, com mensagens em português (ex.: `O nome deve ter no mínimo 2 caracteres`, `O tipo deve ser ENTRADA ou SAIDA`).
- O `ValidationPipe` usa `whitelist` + `forbidNonWhitelisted`: um campo fora do DTO é recusado com 400 (`O campo desconto não é permitido`).
- O pipe para no primeiro erro de cada campo, então a resposta traz uma mensagem por campo inválido.
- O `:id` passa por um `ParseIntPipe` que responde 400 com `O id deve ser um número inteiro`.

**Movimentações e estoque**

O `POST /movimentacoes` roda dentro de `prisma.$transaction`:

1. busca o produto (404 se não existir);
2. atualiza o estoque com `increment` (entrada) ou `decrement` (saída);
3. se o estoque ficou negativo, lança `Estoque insuficiente. Disponível: X, solicitado: Y` (400), e a transação desfaz a atualização;
4. cria a movimentação já incluindo o produto, que reflete o estoque novo.

Se qualquer passo falhar, nada fica gravado. Como o banco trava a linha do produto durante a atualização, duas saídas enviadas ao mesmo tempo também não deixam o estoque negativo.

**Remoção de produto**

Antes de remover, o serviço conta as movimentações do produto e responde **409** se houver alguma.

## Prints

Rotas executadas pelo Swagger (`/api`), nesta ordem, a partir do banco recém-populado pelo seed (Refrigerante 2L: 20 un.; Detergente: 5 un.).

### Swagger — rotas agrupadas pelas tags e DTOs documentados

![Swagger](docs/prints/00-swagger.png)

### Produtos

`GET /produtos` — Detergente e Refrigerante 2L, nessa ordem, com a categoria

![GET /produtos](docs/prints/01-produtos-listar.png)

`GET /produtos/2` — produto com a categoria

![GET /produtos/2](docs/prints/02-produtos-buscar.png)

`GET /produtos/999` — **erro 404**

![GET /produtos/999](docs/prints/03-produtos-buscar-404.png)

`POST /produtos` — cadastro do Suco de Uva (201, com a categoria na resposta)

![POST /produtos](docs/prints/04-produtos-cadastrar.png)

`POST /produtos` — **erro 400**: nome com 1 caractere, sem preço, quantidade negativa e campo extra

![POST /produtos 400](docs/prints/05-produtos-cadastrar-400.png)

`POST /produtos` — **erro 404**: categoria 999

![POST /produtos 404](docs/prints/06-produtos-cadastrar-404.png)

### Movimentações

`POST /movimentacoes` — entrada de 10 Detergentes (estoque vai de 5 para 15)

![POST /movimentacoes entrada](docs/prints/07-movimentacoes-entrada.png)

`POST /movimentacoes` — saída de 3 Refrigerantes (estoque vai de 20 para 17)

![POST /movimentacoes saída](docs/prints/08-movimentacoes-saida.png)

`POST /movimentacoes` — **erro 400**: saída de 50 Detergentes com 15 em estoque

![POST /movimentacoes estoque insuficiente](docs/prints/09-movimentacoes-estoque-insuficiente.png)

`POST /movimentacoes` — **erro 400**: tipo `TROCA` e quantidade 0

![POST /movimentacoes 400](docs/prints/10-movimentacoes-400.png)

`POST /movimentacoes` — **erro 404**: produto 999

![POST /movimentacoes 404](docs/prints/11-movimentacoes-404.png)

`GET /movimentacoes` — a saída (mais recente) aparece antes da entrada; a saída recusada não entrou no histórico

![GET /movimentacoes](docs/prints/12-movimentacoes-listar.png)

### Remoção de produtos

`DELETE /produtos/2` — **erro 409**: o Detergente possui movimentações

![DELETE /produtos/2 409](docs/prints/13-produtos-remover-409.png)

`DELETE /produtos/3` — remove o Suco de Uva (sem movimentações)

![DELETE /produtos/3](docs/prints/14-produtos-remover.png)

`DELETE /produtos/3` de novo — **erro 404**

![DELETE /produtos/3 404](docs/prints/15-produtos-remover-404.png)

`GET /produtos` depois da remoção — o Suco de Uva não aparece mais; Detergente com 15 e Refrigerante com 17

![GET /produtos depois](docs/prints/16-produtos-listar-depois.png)
