# ShopEase · Task 13

[![Docker CI/CD](https://github.com/Shadow-Coding241788/Full-Stack-Tasks/actions/workflows/task-13.yml/badge.svg?branch=main)](https://github.com/Shadow-Coding241788/Full-Stack-Tasks/actions/workflows/task-13.yml)

This is a standalone copy of the [Lab 12 store](../Lab%2012). It keeps the React storefront, Axios requests, NestJS API, SQLite database and simulated checkout. Docker Compose runs two images. GitHub Actions tests them, publishes them to GitHub Container Registry (GHCR) and deploys them on a fresh, temporary runner.

## Start the store

Start Docker Desktop with Linux containers, or use Docker Engine with a recent Compose plugin. Run these commands from the repository root in PowerShell or a terminal.

```sh
cd "task 13"
docker compose up --build --wait
docker compose ps
```

Open [ShopEase](http://127.0.0.1:8080/) and [check API health](http://127.0.0.1:8080/api/shop/health). Both containers should show `healthy`. If port 8080 is busy, set `SHOP_PORT=8081` in a local `.env` file and use port 8081 instead.

| Service | Image target | What it does |
| --- | --- | --- |
| `web` | `web` | Nginx serves the Vite production build and forwards `/api/` to `api:3000`. Only this service publishes a host port. |
| `api` | `api` | Node.js 24 runs the compiled NestJS API as a non-root user. The health check reads the SQLite cart table. |
| `shop-data` | Named volume | Keeps accounts, carts and demo orders in `/data/shopease.sqlite` across container replacements. |

The [Dockerfile](Dockerfile) shares a locked dependency install between build stages. The API image contains compiled code and production dependencies. The web image contains only Nginx, its configuration and the built frontend. [Compose](compose.yaml) defines the deployment, while [the local override](compose.override.yaml) supplies the build targets.

## Lab demonstration

1. Add two Headphones to the cart. The total should be **$268** including $10 shipping.
2. Run `docker compose down` and then `docker compose up --wait`. Refresh the same browser at the same address. The two items should still be there.
3. Check out with sample delivery details. A demo order number appears and the cart empties. No payment is processed.
4. Run `docker compose logs --tail=30` to see recent requests. Stop the store with `docker compose down`. Adding `--volumes` would erase the local demo database.

## CI/CD pipeline

Open [the workflow](../.github/workflows/task-13.yml) or [its runs](https://github.com/Shadow-Coding241788/Full-Stack-Tasks/actions/workflows/task-13.yml). Changes to this folder or its workflow trigger checks on pull requests into `main` and pushes to `main`. You can also select **Run workflow** on `main` to repeat the lab.

| Job | Checks and output |
| --- | --- |
| Test | Install locked packages, compile TypeScript and test the API with Axios. Build and start both images. Check the compiled React bundle, API, catalog and reviews through Nginx. Save a test cart, recreate both containers and verify the cart and price. |
| Publish | On a successful main-branch run, load the tested images without rebuilding, tag both with the commit SHA and push them to GHCR. Record their image digests in the run summary. Only this job has package write permission. |
| Deploy | On a fresh runner, pull both images by digest, wait for healthy containers, and run [read-only smoke checks](scripts/smoke.mjs) through the web port. Remove the temporary stack and its test volume, even on failure. |

Pull requests stop after testing. Publishing uses the repository's built-in `GITHUB_TOKEN`. The deployment lasts for the verification job. It has no permanent public URL.

## Run a published version

After a successful release, copy the two full image references from the **Publish** job summary. If the packages are private, sign in with `docker login ghcr.io` using an account with package read access. In the `task 13` directory, set the following variables in `.env`, replacing both placeholders.

```dotenv
API_IMAGE=ghcr.io/shadow-coding241788/shopease-api@sha256:<api-digest>
WEB_IMAGE=ghcr.io/shadow-coding241788/shopease-web@sha256:<web-digest>
```

```sh
docker compose -f compose.yaml pull
docker compose -f compose.yaml up --no-build --wait
```

To roll back, use both digests from an earlier successful run and repeat those commands. The SQLite volume remains in place. Remove the two image variables before returning to local builds.

## Tests without Docker

With Node.js 24, run `npm.cmd ci`, `npm.cmd test` and `npm.cmd run build` in PowerShell. Use `npm` in Bash. The tests use a separate in-memory database and cover health, products, reviews, registration, login, cart updates, pricing and checkout.

For development, use `npm.cmd run dev` and open the URL printed by Vite. For the single-server production build, run `npm.cmd start` after building and open [port 3000](http://127.0.0.1:3000/). This mode stores data separately in `backend/shopease.sqlite`.
