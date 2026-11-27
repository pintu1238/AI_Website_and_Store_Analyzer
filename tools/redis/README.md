# Local Redis for Celery (Windows)

The audit **worker** needs Redis as Celery’s broker. This repo ships a Windows build so you do not need a separate Redis install for local dev.

---

## Install Redis binaries (once)

1. Download [Redis-x64-5.0.14.1.zip](https://github.com/tporadowski/redis/releases/tag/v5.0.14.1) (tporadowski port).
2. Extract into this folder (`tools/redis/`) so `redis-server.exe` exists here.

If files are already present, skip this step.

---

## Configure backend

In `backend/.env`:

```text
REDIS_URL=redis://localhost:6380/0
```

Port **6380** avoids clashing with a system Redis on **6379** (e.g. winget install).

---

## Start Redis (every dev session)

**Terminal 1** — before API and worker:

```powershell
cd C:\Users\pintu\Desktop\AI-website-analyzer\backend
.\start_redis.ps1
```

This runs `tools/redis/redis-server.exe` with `redis.local.conf` on port 6380.

---

## Verify

```powershell
cd C:\Users\pintu\Desktop\AI-website-analyzer\tools\redis
.\redis-cli.exe -p 6380 ping
```

Expected response: `PONG`.

---

## Full project run

See [root `README.md`](../../README.md) for API, worker, and frontend commands.