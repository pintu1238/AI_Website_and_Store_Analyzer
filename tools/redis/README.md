# Local Redis (Windows)

Celery needs Redis. Use the [tporadowski Redis 5.0.14](https://github.com/tporadowski/redis/releases/tag/v5.0.14.1) Windows build in this folder.

If missing, download `Redis-x64-5.0.14.1.zip` and extract here.

```powershell
cd backend
.\start_redis.ps1
```

This starts Redis on **port 6380** (`redis.local.conf`) so it does not conflict with the winget Redis 3 Windows service on 6379.

`REDIS_URL` in `backend/.env` should be `redis://localhost:6380/0`.
