# Repository Guidelines

## Project Structure & Module Organization

`server.js` configures the Express app and mounts API routes. `routes/` contains the product, order, customer, and report endpoints; `lib/` holds pricing, tax, invoice, inventory, ledger, persistence, date, coupon, and report logic. `config.js` contains shop and business settings. The browser app and its assets live under `public/` (`index.html`, `js/`, and `css/`). `data/db.json` is the local JSON store. Tests belong in `test/` and use Node’s built-in test runner.

## Build, Test, and Development Commands

- `npm install` installs the declared Express dependencies.
- `npm start` runs the app locally on port 3000 (or `PORT` if set).
- `node --test` runs the repository’s tests without extra packages.

There is no build step. The `npm test` script is currently a placeholder that exits with an error; use `node --test` instead.

## Coding Style & Naming Conventions

Use two-space indentation, semicolons, single-quoted strings, and CommonJS `require`/`module.exports` in application code. Match the surrounding file’s conventions: most existing modules use `var` and named exports, while tests use `const`. Keep route handlers in their relevant `routes/*.js` file and reusable business logic in `lib/*.js`. Name tests `*.test.js` and describe the behavior they verify in the test title.

## Testing Guidelines

Use `node:test` and `node:assert/strict`; do not add dependencies for tests. Keep test data in memory and avoid mutating `data/db.json`. Add coverage for success and failure paths when changing route or business logic. No coverage threshold or lint command is configured.

## Commits and Pull Requests

Git metadata is not present in this extracted repository, so project commit conventions cannot be verified. Prefer short imperative commit subjects, such as `Align invoice totals with checkout`. Pull requests should summarize behavior changes, link the relevant issue or ticket, and include test commands and results; add screenshots for visible UI changes.

## Security and Configuration

Treat `config.js` as application configuration, not a place for production secrets. Changes involving persistence should preserve the local data file unless migration is explicitly part of the task. Never commit credentials or customer data.
