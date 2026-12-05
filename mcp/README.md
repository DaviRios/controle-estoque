# Integrações MCP

A base começa sem servidores de projeto ativos. Ao adicionar um, registre provedor, finalidade, transporte, escopo de leitura/escrita, ferramentas permitidas e responsável pela credencial.

- **Codex**. Adapte o [exemplo HTTP](examples/codex-http.toml) em `.codex/config.toml`. Substitua URL e ferramentas pelos valores confirmados e habilite o servidor. Confira com `codex mcp list`.
- **Claude Code**. Adapte o [exemplo HTTP](examples/claude-http.json) em `.mcp.json`. Forneça variáveis pelo ambiente do cliente e aprove o servidor no cliente quando solicitado. Confira com `claude mcp list` ou `/mcp`.
- **Conector gerenciado**. Adicione pela conta que controla o cliente e documente em [Rastreador](../docs/agents/issue-tracker.md). Isso cobre integrações como Trello quando disponibilizadas pelo ambiente.
- **Servidor local**. Use os exemplos stdio para [Codex](examples/codex-stdio.toml) e [Claude Code](examples/claude-stdio.json). Substitua o comando e os argumentos pelo servidor instalado e revisado. Fixe versões e passe somente as variáveis exigidas.

Valide com uma leitura de baixo impacto e prefira credenciais com escopo de leitura para descoberta e revisão. Use OAuth quando exigido.

[Documentação do Codex](https://developers.openai.com/codex/mcp) · [Documentação do Claude Code](https://code.claude.com/docs/en/mcp)
