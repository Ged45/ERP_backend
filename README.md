# ERP_backend

A minimal ERP backend API built with Node.js and NestJS. It uses Neon services: Postgres, Functions, AI Gateway, and Realtime.

## Getting started

```sh
npm install
npm run build
npm start
```

The server listens on port `3000` by default. Set `PORT` to change it.

`npm start` loads `.env` and `.env.local` when the files exist. `neon deploy` writes the Neon variables into `.env.local`.

## Neon services

The project is linked to the Neon project `twilight-breeze-78156603`, branch `production`. `neon.ts` declares the services.

- **Postgres**: `DatabaseService` uses a `pg` pool on `DATABASE_URL` (pooled). Migrations use `DATABASE_URL_UNPOOLED`.
- **Functions**: `FunctionsService` calls the deployed `hello` function with `functionBaseUrl("hello")`.
- **AI Gateway**: `AiGatewayService` calls a model with `@neon/ai-sdk-provider` on `NEON_AI_GATEWAY_BASE_URL` and `NEON_AI_GATEWAY_TOKEN`. Set `NEON_AI_GATEWAY_MODEL` to change the model.
- **Realtime**: `RealtimeService` seals the `health_checks` live query with `NEON_REALTIME_SECRET`.

Apply the schema and deploy:

```sh
npm run db:migrate
neon deploy
```

## Endpoints

- `GET /api/health`: backend status.
- `GET /api/db/health`: runs `SELECT now(), version()` on Postgres.
- `POST /api/db/health-checks`: inserts one row into `health_checks` and returns its `txid`.
- `GET /api/ai/ping`: asks the AI Gateway model for a short reply.
- `GET /api/realtime/health-checks/sealed`: returns a sealed live query for `health_checks`.
- `GET /api/functions/hello`: calls the deployed `hello` function.

## Checks

```sh
npm test          # build and API integration test
npm start         # in one terminal
npm run smoke     # in another terminal: tests each Neon service end to end
```
