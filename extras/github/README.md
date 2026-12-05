# Detecção de segredos no GitHub

Copie [secret-scan.yml](secret-scan.yml) para `.github/workflows/secret-scan.yml` se o projeto usa GitHub Actions. O workflow usa Gitleaks para examinar o histórico, fixa as ações por SHA e desativa comentários e upload de resultados. Em uma organização que exige licença, configure-a como secret criptografado no GitHub.

Revogue ou rotacione credenciais detectadas antes de reparar a exposição no histórico.
