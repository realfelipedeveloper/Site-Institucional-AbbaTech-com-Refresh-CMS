# Plataforma Portal + CMS

Fundacao tecnica inicial da nova plataforma reutilizavel de Portal + CMS.

Estrutura:

- `apps/api`: backend NestJS
- `apps/web`: frontend NextJS
- `packages/database`: Prisma schema e futuras migrations
- `docker-compose.yml`: ambiente local com PostgreSQL

Proximos passos sugeridos:

1. Instalar dependencias com `pnpm install`
2. Copiar `.env.example` para `.env`
3. Subir banco com `docker compose up -d`
4. Gerar client Prisma com `pnpm --filter @refresh/database prisma:generate`
5. Iniciar app web e api

Observacao:

Este scaffold e uma fundacao tecnica inicial. Ele nao substitui o legado atual e foi criado para servir como base dos novos projetos.
