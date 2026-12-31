# Account tests of the Nova app (lane n42-app)

Everything here runs on this machine only. Nothing talks to the live database or the live sign-in
service, no account is made anywhere, and no mail is sent.

## What is here

| File | What it is |
|---|---|
| `standin/` | A local stand-in of the service: a real Postgres with the same roles as the real one (`anon`, `authenticated`, `authenticator`, `service_role`, `auth.users`, `auth.uid()`), plus a small web server that speaks the parts of the service that `public/app/sync.js` uses |
| `rules.cjs` | Proves the row rules of `tools/app/db/*.sql` with three actors: family A, family B, an outsider with only the public key |
| `sync.cjs` | Proves sync with pretend devices (each its own `memory.js` + `sync.js`, own storage, own clock) |
| `lib.cjs` | PASS and FAIL lines, the results file, the exit code |
| `load.cjs` | Loads a plain browser script of `public/app/` in node |
| `results/` | The output of the last run of each test |

## Needed once

- Node 20 or newer.
- The Postgres server programs (looked for in `/usr/lib/postgresql/16/bin`, then 17, then 15; or set `NOVA_PG_BIN`).
- The node module `pg`. It is installed by itself at the first run into `/dev/shm/app/nodetools`
  (or set `NOVA_NODETOOLS`). By hand: `npm --prefix /dev/shm/app/nodetools install pg`.

The database files live in `/dev/shm/app/pg` (or set `NOVA_PG_DIR`). The database server listens on a
socket file in that folder only, on no network port. When the tests run as root, the server runs as
the user `postgres`.

## Run the tests (one command each)

```
node tools/app/test/rules.cjs     # row rules, limits, delete everything   -> results/rules.txt
node tools/app/test/sync.cjs      # two devices, one account               -> results/sync.txt
```

Each test starts the database server when it is not running, makes its own fresh database
(`nova_rules`, `nova_sync`), applies `standin/000_supabase_shapes.sql` and then every file of
`tools/app/db/` in the order of its number, and starts its own web server on a free port.
Every line is `PASS` or `FAIL`. The last line counts both. The exit code is 0 only when nothing failed.
`rules.cjs` applies the `.sql` files twice in a row to prove that they are safe to run twice.

## Start the stand-in by hand (to try the Account screen in a browser)

```
node tools/app/test/standin/start.cjs        # http://127.0.0.1:54399 until Ctrl+C
node tools/app/test/standin/stop.cjs         # stops the database server
```

- Port: 54399, or set `NOVA_STANDIN_PORT`.
- Public key of the stand-in: `sb_publishable_standin_local_only` (not a real key of anything).
- Open the app from a localhost page with `?account=1&api=http://127.0.0.1:54399`.
  `public/app/config.js` takes `?api=` only when the page and the api address are both on localhost.
- Mail is not sent. The links are at `http://127.0.0.1:54399/__test/outbox?email=you@example.com`.
- `POST http://127.0.0.1:54399/__test/expire` makes every sign-in token of before run out.
- A fresh database at every start. `NOVA_STANDIN_KEEP=1` keeps the last one.
  `NOVA_STANDIN_CONFIRM=0` turns "confirm email" off.
- Return addresses the stand-in allows for the email link: anything on `http://localhost`,
  `http://127.0.0.1`, and `https://refael-ai-flow.lovable.app/app/`. Any other address is replaced by
  the main site, like the real service does.

## What the stand-in is and is not

- The row rules, the limits and the functions are the real ones: the same `.sql` files, run by a role
  `postgres` that is not a superuser, like the SQL editor of the real service. Each call through
  `/rest/v1/rpc/<function>` runs as role `authenticated` or `anon` with the claims of the token set
  (`set local role`, `request.jwt.claims`), so the database decides, not the test.
- The stand-in gives new functions in `public` to `anon` by default, like the real service, so the
  tests prove that our own `revoke` lines work.
- The sign-in part is a small copy written for these tests. It follows the public answers of the
  real sign-in service (paths, fields, error codes) as far as known. It is not that service.
- The local Postgres is version 16. The live one is version 17. The files use nothing that differs.
- Not covered here: the live project itself, real mail, the limits on mail per hour, and a browser.
