# Comandos do projeto

| Verificação | Comando |
| --- | --- |
| Build | `npm run build` |
| Tipos e símbolos sem uso | `npm run typecheck` |
| Testes unitários da API | `npm run test:unit` |
| Testes de integração | `npm run test:integration` com `TEST_DATABASE_URL` |
| Suíte da aplicação | `npm test` com `TEST_DATABASE_URL` |
| Configuração do Compose | `docker compose config --quiet` |
| Infra de IA | `npm ci --prefix scripts/ai-infra-validation` seguido de `npm --prefix scripts/ai-infra-validation run verify` |
| Relatório de uso | `node --test scripts/ai-usage-report.test.mjs` |

O [README](../../README.md) descreve como iniciar o banco e configurar os testes. Execute comandos dentro das permissões ativas do ambiente.
