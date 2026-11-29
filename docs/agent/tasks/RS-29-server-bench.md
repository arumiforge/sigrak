# RS-29 — Server benchmark and public-IPv4 hardening (D-496)

Status: in-progress · Branch: `rs/rs-29-server-bench` · Before: R3-10

## Goal
Let the owner check that the new VPS matches its spec and how strong it is, and paste one safe report into a session; close public SSH now that the server has its own IPv4.

## Scope
1. `deploy/server/bench.sh` (English output) and the Indonesian guide `docs/server/uji-kekuatan-server.md`.
2. `setup.sh` option to close SSH from outside once Tunnel SSH works; server guides updated from "NAT VPS" to "one public IPv4".
3. Spec decision recorded (D-496); sizing notes updated where they name the old 8 vCPU / 16 GB.

## Result
(fill in)
