# App Estoque — Atividades 01 e 02

Implementação da **listagem** e do **formulário de cadastro** das telas de **Produtos** e **Movimentações** do sistema de controle de estoque (Expo + React Native + TypeScript).

Projeto-base: [bellincanta/2026DispositivosMoveis](https://github.com/bellincanta/2026DispositivosMoveis/tree/main/projeto/appEstoque/frontend).

## Como executar

```bash
npm install
npm start
```

Login (usuário mockado): `professor@ifpr.edu.br` / `123456`

## O que foi implementado

### Produtos (`src/screens/ProdutosScreen.tsx`)

- `ListaProdutos` — tabela com ID, nome, categoria, preço (`R$ 8,50`) e quantidade; mensagem quando não há produtos.
- `FormularioProduto` — nome, preço, quantidade inicial e categoria (seletor com as categorias de `categoriaApi.listar()`). Todos os campos são obrigatórios; após salvar, a lista é atualizada e o formulário limpo.

### Movimentações (`src/screens/MovimentacoesScreen.tsx`)

- `ListaMovimentacoes` — histórico com data/hora no formato brasileiro (`dd/mm/aaaa hh:mm`), produto, tipo e quantidade. "Entrada" aparece em verde e "Saída" em vermelho. Mensagem quando não há movimentações.
- `FormularioMovimentacao` — produto (o seletor mostra o estoque atual de cada um), tipo (Entrada/Saída) e quantidade. Todos os campos são obrigatórios; após registrar, o histórico é atualizado e o formulário limpo. Erros da API (ex.: estoque insuficiente) aparecem no formulário.

Os formulários ignoram valores só com espaços, recusam preço zero ou mal formatado, ficam desabilitados enquanto salvam (evitando envio duplo) e o botão funciona no primeiro toque mesmo com o teclado aberto.

As telas recarregam os dados sempre que recebem foco, então produtos novos e o estoque atualizado aparecem ao trocar de tela pelo menu lateral.

Os arquivos `src/types/index.ts`, `src/api/api.ts` e `src/api/mockData.ts` não foram alterados.

## Prints

### Produtos

![Tela de Produtos](docs/produtos.png)

### Movimentações

![Tela de Movimentações](docs/movimentacoes.png)
