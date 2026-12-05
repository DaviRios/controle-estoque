# Sandbox opcional

O Compose oferece **inspeção offline**. Aponte `AI_SANDBOX_SOURCE` para um checkout limpo ou uma exportação revisada. O container pode ler os arquivos da pasta montada conforme as permissões do usuário de execução. Use uma cópia sem credenciais, perfis locais e dados privados. O checkout fica somente leitura e `/tmp` é descartável.

```powershell
$env:AI_SANDBOX_SOURCE = 'E:\Git\MeuProjeto-Limpo'
docker compose -f sandbox/compose.yaml config --quiet
docker compose -f sandbox/compose.yaml run --rm inspect sh /workspace/sandbox/check-isolation.sh
docker compose -f sandbox/compose.yaml run --rm inspect
```

A verificação espera que a pasta montada inclua o template. Use uma imagem Alpine já presente no cache local. O perfil bloqueia download automático. `AI_SANDBOX_IMAGE` permite escolher outra imagem compatível com `sh`, `awk` e os utilitários POSIX usados.

Para edição e autenticação, abra o cliente de IA em um ambiente aprovado. No Linux, execute `sh sandbox/run-agent.sh codex` ou `sh sandbox/run-agent.sh claude` a partir da raiz do projeto. O comando depende de `flock` e do cliente instalado. A trava coordena apenas os processos que usam o mesmo arquivo de lock.
