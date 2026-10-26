# Start local Redis 5 on 6380 (avoids winget Redis 3 service on 6379).
$ErrorActionPreference = "Continue"
$repoRoot = Split-Path $PSScriptRoot -Parent
$redisDir = Join-Path $repoRoot "tools\redis"
$server = Join-Path $redisDir "redis-server.exe"
$cli = Join-Path $redisDir "redis-cli.exe"
$conf = Join-Path $redisDir "redis.local.conf"

if (-not (Test-Path $server)) {
  Write-Error "Redis not found at $server. See tools/redis/README.md"
  exit 1
}

if (-not (Test-Path $conf)) {
  @"
port 6380
bind 127.0.0.1
"@ | Set-Content -Path $conf -Encoding ascii
}

# Ping may fail when Redis is down — that is normal; do not stop the script.
$pong = ""
try {
  $pong = (& $cli -p 6380 ping 2>$null | Out-String).Trim()
} catch {
  $pong = ""
}

if ($pong -eq "PONG") {
  Write-Host "Redis already running on 6380"
  exit 0
}

Write-Host "Starting Redis on 6380..."
Start-Process -FilePath $server -ArgumentList "redis.local.conf" -WorkingDirectory $redisDir -WindowStyle Hidden
Start-Sleep -Seconds 2

$pong2 = ""
try {
  $pong2 = (& $cli -p 6380 ping 2>$null | Out-String).Trim()
} catch {
  $pong2 = ""
}

if ($pong2 -eq "PONG") {
  Write-Host "OK: Redis is running (PONG)"
  exit 0
}

Write-Host "ERROR: Redis did not start. Try manually:"
Write-Host "  cd $redisDir"
Write-Host "  .\redis-server.exe redis.local.conf"
exit 1
