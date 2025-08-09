## Event Platform Monorepo

Monorepo con pnpm workspaces que implementa una plataforma de eventos con AWS EventBridge, SQS, NestJS, Hygen y LocalStack.

### Requisitos previos
- Node.js LTS + pnpm
- Docker + Docker Compose

### 5 pasos para correr local
1. Instalar dependencias: `pnpm install`
2. Levantar infraestructura local: `make up`
3. Sembrar recursos (bus, reglas, colas): `make seed`
4. Iniciar dev server: `make dev`
5. Probar tests: `make test`

Swagger disponible en `http://localhost:3000/docs` cuando `loans-api` esté corriendo.

