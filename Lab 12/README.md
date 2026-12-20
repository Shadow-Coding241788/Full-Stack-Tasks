# ShopEase — Lab 12

This folder combines the Lab 11 React storefront with the ShopEase NestJS API adapted from Lab9. Axios connects them. Both parts run from this folder without the earlier labs.

## Run locally

Use Node.js 24 and npm. In PowerShell, starting from the repository root, run

```powershell
Set-Location "Lab 12"
npm.cmd ci
npm.cmd run dev
```

Run `npm.cmd ci` only for a fresh install. Open [the storefront](http://localhost:5173/) or the URL printed by Vite. The dev command compiles NestJS and starts both servers. Vite forwards `/api` requests to `127.0.0.1:3000`. If that port is in use, set `$env:PORT = '3001'` before starting. Restart the command after changing backend TypeScript.

For a single-server build, stop development with Ctrl+C, run `npm.cmd run build` and then `npm.cmd start`. Open [the built store](http://127.0.0.1:3000/).

## Axios integration

The shared client in [frontend/src/api.mjs](frontend/src/api.mjs) uses the base path `/api/shop` and unwraps the NestJS response. The React pages display errors from the server.

| Request | Action |
| --- | --- |
| GET `/products` and `/reviews` | Load the storefront |
| GET `/cart` | Restore the browser's cart |
| PUT `/cart` | Save product IDs and quantities after adding, editing or removing items |
| POST `/signup` and `/login` | Create an account and verify credentials |
| POST `/checkout` | Validate delivery details, record the order and clear the cart in one transaction |

The server calculates prices and charges $10 shipping for a nonempty cart. Cart updates and checkout carry a version number so a stale tab cannot overwrite newer changes.

## Demo data and tests

Use sample details. SQLite saves accounts with hashed passwords, carts and demo orders in `backend/shopease.sqlite`, which Git ignores. Login verifies credentials only. Carts belong to the browser through a random ID in local storage, so changing browsers or ports gives you a separate cart. Guest checkout is available. Card payments are simulated.

Run `npm.cmd test` to exercise the Axios client against a real NestJS server using a separate in-memory database.
