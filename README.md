# Controle de Estoque

Duas pessoas tentam comprar o último iPhone. A API confirma uma compra (`201`), recusa a outra por falta de estoque (`409`) e deixa **zero unidades e um pedido gravado**. Se a gravação do pedido falhar, o PostgreSQL desfaz a baixa.

## Rodar com Docker

```sh
docker compose up -d --build --wait
```

1. Abra o [painel de teste](http://localhost:3000/).
2. Clique em **Preparar iPhone com 1 unidade**. Cada cenário cria um produto com SKU próprio.
3. Clique em **Disparar 2 compras**. O painel exibe as duas respostas, o saldo e o pedido gravado. Qualquer uma das tentativas pode vencer.

O painel usa uma paleta inspirada em [Invoker, de Dota 2](https://www.dota2.com/hero/invoker/). A [documentação interativa](http://localhost:3000/docs/) e o [JSON OpenAPI](http://localhost:3000/docs/json) também estão disponíveis.

A API aplica as migrações ao iniciar. O Compose publica a API na porta `3000` e o PostgreSQL na `5433`, ambos no loopback. As variáveis `HTTP_PORT` e `POSTGRES_PORT` ajustam essas portas. As credenciais fixas do Compose pertencem ao ambiente local.

## Rotas da API

| Método e rota | Operação |
| --- | --- |
| `POST /api/products` | Cadastra um produto com `sku`, `name` e `stock` |
| `GET /api/products` | Lista produtos |
| `GET /api/products/{id}` | Consulta o produto e seu saldo |
| `POST /api/products/{id}/restock` | Adiciona `quantity` unidades |
| `POST /api/orders` | Compra `quantity` unidades de `productId` |
| `GET /api/products/{id}/orders` | Lista os pedidos do produto |

## Como a compra preserva o estoque

```sql
UPDATE products
SET stock = stock - $2
WHERE id = $1 AND stock >= $2
RETURNING stock;
```

No isolamento `READ COMMITTED`, se outro `UPDATE` estiver alterando a mesma linha, o PostgreSQL aguarda e reavalia o `WHERE` com o saldo atualizado. Com uma unidade, a segunda compra encontra saldo zero. A baixa e o `INSERT` do pedido usam a mesma conexão e transação, com `COMMIT` após as duas operações e `ROLLBACK` em caso de falha. A restrição `CHECK (stock >= 0)` também protege a tabela. [Isolamento de transações no PostgreSQL 17](https://www.postgresql.org/docs/17/transaction-iso.html)

## Testes e desenvolvimento

Com Node.js 24+ e Docker, suba o banco e instale as dependências.

```sh
docker compose up -d --wait db
npm ci
```

No PowerShell, configure o banco de testes e rode as verificações.

```powershell
$env:TEST_DATABASE_URL = 'postgres://estoque:estoque_local@127.0.0.1:5433/estoque'
npm test
npm run typecheck
npm run build
```

Em Bash, use `export TEST_DATABASE_URL=...` com a mesma URL. Os testes de integração criam e removem um schema isolado. O teste de concorrência segura a linha do produto, confirma no `pg_stat_activity` que as duas compras aguardam pelo bloqueio e então libera a disputa. O teste de rollback força uma falha real no `INSERT` e verifica que o saldo está intacto e a próxima compra funciona.

Use `npm run test:unit` para verificar a API sem conectar ao PostgreSQL. Para subir a aplicação fora do Compose, defina `DATABASE_URL` com a URL do banco local e rode `npm run dev`. `npm run migrate` aplica as migrações separadamente. O [workflow de CI](.github/workflows/ci.yml) executa as verificações em pushes e pull requests com PostgreSQL 17.

## Infraestrutura de IA

O projeto usa a base `ia-infra-default` para Codex e Claude Code. Consulte o [guia do projeto](AGENTS.md), o [Vault](vault/INDEX.md) e os [comandos de verificação](docs/agents/command-policy.md).
