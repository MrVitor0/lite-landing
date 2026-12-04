# Contribuindo

Obrigado por ajudar! O template só tem valor se continuar **leve**, então:

1. Abra uma issue antes de mudanças grandes (nova integração, nova seção, nova dependência).
2. Dependência nova que roda no navegador precisa vir com o custo em KB (gzip) e o motivo.
3. Siga o [AGENTS.md](AGENTS.md): Server Components por padrão, textos em `src/content/`,
   integrações opcionais por variável de ambiente.
4. Rode `pnpm check` e `pnpm build` antes do PR. Mudou hook ou marca? Rode `pnpm og`.
5. Nada de dado real de cliente, número de telefone, pixel ou segredo no código ou nos testes.
