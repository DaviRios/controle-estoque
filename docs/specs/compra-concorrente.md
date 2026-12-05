# Compra concorrente

- Dado um produto com uma unidade, duas compras simultâneas de uma unidade devem retornar um `201` e um `409` com `INSUFFICIENT_STOCK`. O saldo final deve ser zero e o histórico deve conter exatamente o pedido confirmado.
- Dado saldo suficiente, uma compra deve gravar o pedido e descontar a quantidade solicitada. Se o banco rejeitar a gravação, a API deve responder `500` e o saldo anterior deve continuar disponível.
- A API deve validar SKU, ID e quantidades antes de chamar o banco. Produto ausente retorna `404`, SKU repetido retorna `409` e entradas inválidas retornam `400`.
- O painel deve preparar um produto com uma unidade e mostrar as duas respostas da API, o saldo consultado e os pedidos persistidos.

Os testes usam as rotas HTTP e consultam o estado resultante pelas rotas de produto e histórico. O PostgreSQL fornece uma observação independente da disputa entre as transações.
