# FinancialCalcPro

Production-ready Docker image for FinancialCalcPro.

## Build

```bash
docker build -t financialcalcpro:latest .
```

## Run

### Standalone

```bash
docker run -d \
  --name financialcalcpro \
  -p 5555:5555 \
  -e SUPABASE_URL=https://xxx.supabase.co \
  -e SUPABASE_ANON_KEY=xxx \
  -e SUPABASE_SERVICE_ROLE_KEY=xxx \
  -e JWT_SECRET=$(openssl rand -hex 32) \
  financialcalcpro:latest
```

### Docker Compose

```bash
# .env dosyası oluştur
cp .env.example .env
# Değerleri doldur

# Başlat
docker compose up -d

# Redis ile birlikte
docker compose --profile with-redis up -d
```

## Health Check

```bash
curl http://localhost:5555/api/health
```

## Image

- **Base:** `node:20-alpine` (multi-stage, final image ~150 MB)
- **User:** `nodejs` (non-root, UID 1001)
- **Health check:** `/api/health` endpoint, 30s interval
- **Logs:** JSON driver, 10 MB max, 3 files rotation
