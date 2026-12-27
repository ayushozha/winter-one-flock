# Shared counts

Use Docker with Compose v2. Run `bash launch.sh local` here to build the Node gateway, start the pinned open source Convex backend and deploy the room functions. Only the gateway is bound to the host, on loopback port 19603. The deployment credential goes from the Convex container to a short-lived command over a pipe. No key belongs in a client, repository or configuration file.

Run the static web build as described in the [project notes](../../projects/one-flock/README.md). Open http://127.0.0.1:8080/one-flock/?shared=1 and invite another browser on this machine. The normal hosted site uses a relative path for the gateway.

## Verify

- With Node 24 here, run `npm ci --ignore-scripts` then `npm test` to run the Mastra workflow test cases.
- Run `node --test integration.mjs` against the local service to verify a write race and the resulting report.
- In the repository root, install the Playwright Python package and Chromium. Run `FLOCK_API=1 python test/flows.py one-flock` from a POSIX shell for desktop and mobile shared rooms. Without FLOCK_API the test covers the static experience.
- To stop only this service, run `docker compose -p winterlabs-one-flock-test -f compose.yaml -f local.yaml down`.

Mastra runs two deterministic steps over validated observations. The first collects totals and station leaders. The second suggests a recount for the species with the greatest uncertainty. No remote model is needed. A Convex mutation applies a single delta to the latest row. Each revision is monotonic, so a late poll cannot replace a newer edit. Reads refresh every 1.7 seconds on visible tabs. A room stores 12 integer tallies, its expiry, revision and random handle. No arbitrary observations can be saved.

[Convex self-hosting](https://github.com/convex/convex-backend/tree/main/self-hosted) · [Mastra workflows](https://mastra.ai/docs/workflows/overview)
