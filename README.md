# Aeris ? Interfaz Web de Monitoreo Ambiental

Plataforma web para la visualizaci?n y gesti?n de calidad del aire: dashboard operativo, mapas de calor (IDW/Kriging), terreno 3D, anal?tica, estaciones, mediciones, meteorolog?a y administraci?n de usuarios.

**Producci?n:** https://monitoreo-web-aeris.vercel.app

---

## Stack tecnol?gico

| Capa | Tecnolog?a |
|---|---|
| Framework | React 18 + TypeScript |
| Bundler | Vite |
| Estilos | Tailwind CSS (dise?o Aeris, modo oscuro/claro) |
| Data fetching / cach? | TanStack React Query |
| Estado global | Zustand |
| Mapas / geoespacial | MapLibre GL + Deck.gl |
| Gr?ficas | Recharts |
| Formularios / validaci?n | React Hook Form + Zod |
| Exportaci?n | jsPDF / captura de mapa (canvas) + XLSX (SheetJS) |
| Notificaciones | Sonner |

## Funcionalidades principales

- **Dashboard**: resumen operativo, KPIs y ranking de estaciones m?s contaminadas.
- **Mapa 2D**: heatmap de contaminaci?n (IDW/Kriging), zonas cr?ticas, filtro por contaminante/fecha/hora, estad?sticas (min/prom/max) y exportaci?n a PDF con captura real del mapa.
- **Terreno 3D**: relieve real (SRTM) con capa de contaminaci?n sobre el terreno.
- **Anal?tica**: series temporales, comparaci?n por barras y correlaci?n meteorol?gica (temperatura vs PM2.5).
- **Estaciones**: CRUD, historial de mediciones y reporte PDF por estaci?n.
- **Mediciones**: listado/gesti?n, importaci?n CSV/XLSX y exportaci?n a Excel.
- **Meteorolog?a**: consulta y registro de variables meteorol?gicas.
- **Geograf?a** (admin): puntos geogr?ficos y pol?gonos de zona sobre mapa, importaci?n y exportaci?n a Excel.
- **Usuarios** (admin): listado, alta, cambio de rol y activaci?n/desactivaci?n.
- **Auth/RBAC**: login JWT, rutas protegidas y navegaci?n seg?n rol.

## Estructura del proyecto

Organizaci?n por *features* (alineada al dominio):

```text
src/
  api/                  # cliente HTTP, tipos y utilidades de API
  components/           # UI base y layout (sidebar/header/modales)
  features/
    auth/
    dashboard/
    maps/
    stations/
    measurements/
    meteorology/
    analytics/
    geography/
    users/
    reports/
  routes/               # definici?n de rutas y guards (RBAC)
  store/                # estado global (Zustand)
  lib/                  # utilidades compartidas
```

## Instalaci?n y ejecuci?n local

### Requisitos
- Node.js 18+ (recomendado 20+)
- npm

### 1) Instalar dependencias
```bash
npm install
```

### 2) Configurar variables de entorno
Crea un archivo `.env` en la ra?z de `web-monitoreo/`:

```env
VITE_API_URL=http://localhost:8000
```

Para producci?n, `VITE_API_URL` debe apuntar a la API desplegada.

### 3) Ejecutar en desarrollo
```bash
npm run dev
```

Aplicaci?n: `http://localhost:5173`

## Scripts

```bash
npm run dev       # entorno de desarrollo
npm run build     # typecheck + build de producci?n
npm run preview   # previsualizar build
npm run lint      # lint
```

## Dise?o

Interfaz **Aeris** con soporte de **modo oscuro/claro**, componentes consistentes y layouts responsivos orientados a operaci?n y an?lisis ambiental.

## Despliegue

- Frontend: Vercel (SPA con rewrite de rutas a `index.html`).
- Backend (API): Railway ? configurar `VITE_API_URL` en el entorno de Vercel.
