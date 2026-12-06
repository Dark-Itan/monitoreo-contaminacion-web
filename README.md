# Web Monitoreo de Calidad del Aire

Frontend React + TypeScript + Vite para el sistema de monitoreo de calidad del aire. Consume la API FastAPI desplegada en Railway.

## Produccion

- **URL:** <https://monitoreo-web-aeris.vercel.app>
- **Backend:** <https://api-aeris-production.up.railway.app>
- **Vercel:** cuenta `aerisairquality-6731` (`aeris.airquality@gmail.com`), proyecto `monitoreo-web-aeris`.
- **Variable de build:** `VITE_API_URL=https://api-aeris-production.up.railway.app` (solo origen, sin `/api/v1` ni barra final).
- **SPA:** rewrite `/(.*)` → `/index.html` definido en `infra/vercel.json`.

## Stack

React 18, TypeScript, Vite 8, Tailwind CSS, React Router, TanStack Query, Axios, Zustand, React Hook Form + Zod, deck.gl/MapLibre, Recharts.

## Desarrollo local

```powershell
npm install
Copy-Item .env.example .env.local
# .env.local: VITE_API_URL=http://localhost:8000
npm run dev
```

Vite sirve en <http://localhost:5173>. El backend local debe correr en <http://localhost:8000> y permitir ese origen en `CORS_ORIGINS`.

## Build y preview

```powershell
npm run build
npm run preview
```

La salida de produccion queda en `dist/`.

## Despliegue en Vercel

Verifica la cuenta antes de desplegar:

```powershell
vercel whoami
# Debe devolver: aerisairquality-6731
```

Si la CLI esta autenticada con otra cuenta:

```powershell
vercel logout
vercel login
```

Despliega a produccion usando el `vercel.json` del directorio `infra/`:

```powershell
vercel --prod --yes --local-config ..\infra\vercel.json
```

Notas:

- Vite incrusta `VITE_API_URL` en build time. Si cambia la URL del backend, actualiza la variable en Vercel y vuelve a desplegar.
- El proyecto se construye desde `web-monitoreo/`; `--local-config` solo aporta build, output y rewrites.
- Si cambia el dominio de Vercel, actualiza `CORS_ORIGINS` en Railway y espera el redespliegue del backend.

## Seguridad

- `.env*` y `.vercel/` estan excluidos por `.gitignore`; no commitees secretos ni estado local de la CLI.
- `VITE_*` se expone en el bundle publico: no pongas secretos en esas variables.

La guia operativa completa esta en `../infra/README.md`.
