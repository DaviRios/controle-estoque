# Guia de trabalho do projeto

- Comece por `vault/INDEX.md` para selecionar o contexto aplicável. Consulte `docs/agents/project-context.md` para fatos e pendências, `docs/agents/workflow.md` para a trilha de trabalho e `docs/agents/command-policy.md` antes de executar comandos.
- Em trabalhos com múltiplas etapas, consulte `docs/agents/execution-guardrails.md` e `docs/agents/ai-context-efficiency.md`. Para rastreador e linguagem de domínio, consulte `docs/agents/issue-tracker.md` e `docs/agents/domain.md`.
- Use as skills de `.agents/skills/`. No Codex, invoque `$nome`. No Claude Code, invoque `/nome`. Quando houver delegação autorizada, use papéis de leitura para pesquisa, planejamento e revisão.
- Inspecione código e testes antes de editar. Preserve o trabalho existente. Valide os pontos de entrada e mantenha decisões de produto em specs, vocabulário em `GLOSSARY.md` e decisões arquiteturais duráveis em `docs/adr/`.
- Em revisão, avalie padrões e aderência à especificação separadamente. Cada achado precisa de evidência, local e impacto. Registre verificações realmente realizadas.
- Respeite permissões do ambiente. Obtenha autorização explícita para publicar, fazer deploy, alterar credenciais, destruir dados ou mutar sistemas externos. Mantenha segredos fora do Git, prompts persistidos, comentários e checkpoints.
