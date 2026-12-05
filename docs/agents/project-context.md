# Contexto do projeto

- Controle de Estoque é um laboratório de compras concorrentes com persistência real.
- O painel prepara um iPhone com uma unidade, dispara uma ou duas compras, repõe uma unidade e mostra as respostas e os pedidos gravados.
- O backend usa TypeScript, Fastify e PostgreSQL. A interface em HTML, CSS e JavaScript é servida pela mesma aplicação. `src/server.ts` é o ponto de entrada.
- `compose.yaml` inicia API e banco no loopback. A API aplica os arquivos de `migrations/` ao iniciar. O Swagger está em `/docs/`.
- A CI usa o PostgreSQL 17. Os testes de integração criam um schema próprio por execução.
- O [cenário de compra](../specs/compra-concorrente.md) define os critérios de aceite. Consulte os [comandos](command-policy.md) para verificá-los.
