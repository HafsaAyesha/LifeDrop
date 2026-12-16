# LifeDrop

LifeDrop is the foundation for a Pakistan-first blood donor and blood request PWA. Phase 0 provides a React development status page and a read-only API health check backed by MongoDB. The [architecture guide](ARCHITECTURE.md) defines the pilot scope and future phases.

## Prerequisites

- Node.js 24 LTS and its bundled npm
- MongoDB Community Edition 8.0, listening on `127.0.0.1:27017` for local development

See the [MongoDB Community installation manual](https://www.mongodb.com/docs/v8.0/administration/install-community/) for your operating system. If you already have MongoDB running locally, use that instance. The [development notes](docs/development.md) describe the cloud setup.

## Install and configure

Run from the repository root.

```sh
npm --prefix client ci
npm --prefix server ci
cp -n server/.env.example server/.env
```

The example points to the local `lifedrop` database. Edit `server/.env` if MongoDB uses a different local address or requires credentials. Keep connection strings with credentials in your local environment. MongoDB has no app collections to initialize in Phase 0.

`client/.env` is optional. Copy `client/.env.example` if you change the API port and need to set `API_PROXY_TARGET`. Vite forwards `/api` to Express without exposing the target as a browser environment variable.

## Run and verify

Start MongoDB first. Then start the two apps from the repository root in separate terminals.

```sh
npm --prefix server run dev
npm --prefix client run dev
```

Open `http://localhost:5173/`. The status page checks Express and MongoDB using a relative `/api/health` request. You can also check the Vite proxy directly.

```sh
curl --fail http://localhost:5173/api/health
npm --prefix server test
npm --prefix client run build
```

The health check returns HTTP 200 with `data.database` set to `connected` after a successful MongoDB ping. If MongoDB becomes unavailable after startup, the running API returns HTTP 503. The Express listener uses loopback on port 3001 by default.

`npm --prefix server start` runs Express without watch mode. `npm --prefix client run preview` serves the production build locally on port 4173 and uses the same development API target.
