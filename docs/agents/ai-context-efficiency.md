# Contexto e uso de tokens

1. Leia instruções aplicáveis, o índice do Vault e fontes de decisão ligadas à tarefa.
2. Use busca específica com `rg` e carregue trechos próximos a símbolos, testes e pontos de entrada. Reuse resultados ainda atuais.
3. Agrupe leituras independentes, limite a saída e use checkpoints para retomar sem reler o histórico inteiro.
4. Use contagens medidas. Declare lacunas quando o cliente não fornecer telemetria. Guarde registros em `.scratch/` sem prompts, dados pessoais ou segredos.

O relatório opcional aceita eventos JSONL conforme [o exemplo](../../scripts/ai-usage.example.jsonl). Execute `node scripts/ai-usage-report.mjs .scratch/ai-usage.jsonl` ou acrescente `--json`. O cliente ou orquestrador deve fornecer as contagens de uso.
