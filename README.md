# Aeris — Interfaz Web de Monitoreo Ambiental

Plataforma web para la visualización y gestión de calidad del aire: dashboard operativo, mapas de calor (IDW/Kriging), terreno 3D, analítica, estaciones, mediciones, meteorología y administración de usuarios.

**Producción:** https://monitoreo-web-aeris.vercel.app

---

## Stack tecnológico

| Capa | Tecnología |
|---|---|
| Framework | React 18 + TypeScript |
| Bundler | Vite |
| Estilos | Tailwind CSS (diseño Aeris, modo oscuro/claro) |
| Data fetching / caché | TanStack React Query |
| Estado global | Zustand |
| Mapas / geoespacial | MapLibre GL + Deck.gl |
| Gráficas | Recharts |
| Formularios / validación | React Hook Form + Zod |
| Exportación | jsPDF / captura de mapa (canvas) + XLSX (SheetJS) |
| Notificaciones | Sonner |

## Funcionalidades principales

- **Dashboard**: resumen operativo, KPIs y ranking de estaciones más contaminadas.
- **Mapa 2D**: heatmap de contaminación (IDW/Kriging), zonas críticas, filtro por contaminante/fecha/hora, estadísticas (min/prom/max) y exportación a PDF con captura real del mapa.
- **Terreno 3D**: relieve real (SRTM) con capa de contaminación sobre el terreno.
- **Analítica**: series temporales, comparación por barras y correlación meteorológica (temperatura vs PM2.5).
- **Estaciones**: CRUD, historial de mediciones y reporte PDF por estación.
- **Mediciones**: listado/gestión, importación CSV/XLSX y exportación a Excel.
- **Meteorología**: consulta y registro de variables meteorológicas.
- **Geografía** (admin): puntos geográficos y polígonos de zona sobre mapa, importación y exportación a Excel.
- **Usuarios** (admin): listado, alta, cambio de rol y activación/desactivación.
- **Auth/RBAC**: login JWT, rutas protegidas y navegación según rol.

## Estructura del proyecto

Organización por *features* (alineada al dominio):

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
  routes/               # definición de rutas y guards (RBAC)
  store/                # estado global (Zustand)
  lib/                  # utilidades compartidas
```

## Instalación y ejecución local

### Requisitos
- Node.js 18+ (recomendado 20+)
- npm

### 1) Instalar dependencias
```bash
npm install
```

### 2) Configurar variables de entorno
Crea un archivo `.env` en la raíz de `web-monitoreo/`:

```env
VITE_API_URL=http://localhost:8000
```

Para producción, `VITE_API_URL` debe apuntar a la API desplegada.

### 3) Ejecutar en desarrollo
```bash
npm run dev
```

Aplicación: `http://localhost:5173`

## Scripts

```bash
npm run dev       # entorno de desarrollo
npm run build     # typecheck + build de producción
npm run preview   # previsualizar build
npm run lint      # lint
```

## Diseño

Interfaz **Aeris** con soporte de **modo oscuro/claro**, componentes consistentes y layouts responsivos orientados a operación y análisis ambiental.

## Despliegue

- Frontend: Vercel (SPA con rewrite de rutas a `index.html`).
- Backend (API): Railway — configurar `VITE_API_URL` en el entorno de Vercel.
