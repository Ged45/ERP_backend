# ERP_backend

A minimal ERP backend API built with Node.js and NestJS. This starter intentionally has no database or persistence layer.

## Getting started

```sh
npm install
npm run build
npm start
```

The server listens on port `3000` by default. Set `PORT` to change it.

## Health endpoint

`GET /api/health` returns:

```json
{"status":"ok","service":"erp-backend"}
```

Run the API integration test with `npm test`.