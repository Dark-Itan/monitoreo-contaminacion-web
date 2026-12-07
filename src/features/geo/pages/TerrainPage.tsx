import { useEffect, useMemo, useRef, useState } from 'react'
import Map, { NavigationControl, useControl } from 'react-map-gl/maplibre'
import type { MapRef } from 'react-map-gl/maplibre'
import { MapboxOverlay } from '@deck.gl/mapbox'
import { TerrainLayer } from '@deck.gl/geo-layers'
import { ColumnLayer, ScatterplotLayer, TextLayer } from '@deck.gl/layers'
import { ArrowLeft, Mountain, RotateCcw, Info } from 'lucide-react'
import { Link } from 'react-router-dom'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Skeleton } from '@/components/ui/skeleton'
import { useUiStore } from '@/store/ui.store'
import { listStations } from '@/features/stations/api/stations.api'
import type { StationResponse } from '@/api/types'
import { getElevation, type ElevationResponse } from '../api/geo.api'
import { formatNumber } from '@/lib/format'

function ensureMapTransform(map: unknown): void {
  const m = map as {
    transform?: unknown
    _renderTaskQueue?: { add?: (cb: () => void) => void }
  }
  if (!m.transform) {
    m.transform = { cameraElevationReference: 'ground', elevation: 0 }
  }
  if (!m._renderTaskQueue) {
    m._renderTaskQueue = { add: () => {} }
  } else if (typeof m._renderTaskQueue.add !== 'function') {
    m._renderTaskQueue.add = () => {}
  }
}

function DeckOverlay(props: { layers: unknown[] }) {
  const overlay = useControl(() => new MapboxOverlay({ interleaved: false, layers: [] }))
  overlay.setProps({ layers: props.layers as never[] })
  return null
}

// Terrarium encoding: elevation = (r * 256 + g + b / 256) - 32768
function encodeTerrarium(elevation: number): [number, number, number] {
  const value = Math.max(0, elevation + 32768)
  const r = Math.floor(value / 256)
  const g = Math.floor(value % 256)
  const b = Math.floor((value - Math.floor(value)) * 256)
  return [Math.min(255, r), Math.min(255, g), Math.min(255, b)]
}

function makeHeightmapDataUrl(grid: number[][]): string {
  const rows = grid.length
  const cols = grid[0]?.length ?? 0
  const canvas = document.createElement('canvas')
  canvas.width = cols
  canvas.height = rows
  const ctx = canvas.getContext('2d')!
  const image = ctx.createImageData(cols, rows)
  // image row 0 = north => use grid last row first
  for (let y = 0; y < rows; y++) {
    const gridRow = grid[rows - 1 - y] ?? []
    for (let x = 0; x < cols; x++) {
      const elev = Number(gridRow[x] ?? 0)
      const [r, g, b] = encodeTerrarium(elev)
      const i = (y * cols + x) * 4
      image.data[i] = r
      image.data[i + 1] = g
      image.data[i + 2] = b
      image.data[i + 3] = 255
    }
  }
  ctx.putImageData(image, 0, 0)
  return canvas.toDataURL('image/png')
}

function elevationColor(t: number): [number, number, number] {
  // t in [0,1] -> green -> brown -> light rock -> white
  const stops: Array<[number, [number, number, number]]> = [
    [0, [34, 85, 55]],
    [0.25, [74, 140, 76]],
    [0.5, [166, 150, 96]],
    [0.75, [145, 120, 96]],
    [1, [235, 235, 230]],
  ]
  for (let i = 0; i < stops.length - 1; i++) {
    const [p0, c0] = stops[i]
    const [p1, c1] = stops[i + 1]
    if (t >= p0 && t <= p1) {
      const f = (t - p0) / (p1 - p0 || 1)
      return [
        Math.round(c0[0] + (c1[0] - c0[0]) * f),
        Math.round(c0[1] + (c1[1] - c0[1]) * f),
        Math.round(c0[2] + (c1[2] - c0[2]) * f),
      ]
    }
  }
  return stops[stops.length - 1][1]
}

function makeTextureDataUrl(grid: number[][]): string {
  const rows = grid.length
  const cols = grid[0]?.length ?? 0
  const canvas = document.createElement('canvas')
  canvas.width = cols
  canvas.height = rows
  const ctx = canvas.getContext('2d')!
  const image = ctx.createImageData(cols, rows)
  let min = Infinity
  let max = -Infinity
  for (const row of grid) for (const v of row) { if (v < min) min = v; if (v > max) max = v }
  const range = max - min || 1
  for (let y = 0; y < rows; y++) {
    const gridRow = grid[rows - 1 - y] ?? []
    for (let x = 0; x < cols; x++) {
      const elev = Number(gridRow[x] ?? 0)
      const t = (elev - min) / range
      const [r, g, b] = elevationColor(t)
      const i = (y * cols + x) * 4
      image.data[i] = r
      image.data[i + 1] = g
      image.data[i + 2] = b
      image.data[i + 3] = 255
    }
  }
  ctx.putImageData(image, 0, 0)
  return canvas.toDataURL('image/png')
}

function sampleElevation(grid: number[][], bounds: ElevationResponse['bounds'], lat: number, lon: number): number {
  const rows = grid.length
  const cols = grid[0]?.length ?? 1
  const latT = (lat - bounds.min_lat) / (bounds.max_lat - bounds.min_lat || 1)
  const lonT = (lon - bounds.min_lon) / (bounds.max_lon - bounds.min_lon || 1)
  const row = Math.max(0, Math.min(rows - 1, Math.round(latT * (rows - 1))))
  const col = Math.max(0, Math.min(cols - 1, Math.round(lonT * (cols - 1))))
  return Number(grid[row]?.[col] ?? 0)
}

type StationPoint = StationResponse & { elevation: number }

const DEFAULT_VIEW = {
  longitude: -93.1156,
  latitude: 16.76,
  zoom: 11.3,
  pitch: 55,
  bearing: -20,
}

export function TerrainPage() {
  const theme = useUiStore((s) => s.theme)
  const [elevation, setElevation] = useState<ElevationResponse | null>(null)
  const [stations, setStations] = useState<StationResponse[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [viewState, setViewState] = useState(DEFAULT_VIEW)
  const mapRef = useRef<MapRef | null>(null)

  useEffect(() => {
    let mounted = true
    async function load() {
      try {
        setLoading(true)
        setError(null)
        // BBox alrededor de Tuxtla Gutiérrez (cubre estaciones demo ST001-ST003)
        const [elev, sts] = await Promise.all([
          getElevation({ min_lat: 16.70, max_lat: 16.82, min_lon: -93.18, max_lon: -93.05, resolution: 20 }),
          listStations({ is_active: true }),
        ])
        if (!mounted) return
        setElevation(elev)
        setStations(sts)
      } catch (e) {
        if (!mounted) return
        setError(e instanceof Error ? e.message : 'No se pudo cargar el terreno 3D.')
      } finally {
        if (mounted) setLoading(false)
      }
    }
    load()
    return () => { mounted = false }
  }, [])

  const stationPoints: StationPoint[] = useMemo(() => {
    if (!elevation) return stations.map((s) => ({ ...s, elevation: 0 }))
    return stations.map((s) => ({
      ...s,
      elevation: sampleElevation(elevation.grid, elevation.bounds, s.lat, s.lon),
    }))
  }, [stations, elevation])

  const terrainLayer = useMemo(() => {
    if (!elevation) return null
    const elevationData = makeHeightmapDataUrl(elevation.grid)
    const texture = makeTextureDataUrl(elevation.grid)
    return new TerrainLayer({
      id: 'terrain-real',
      elevationData,
      texture,
      bounds: [elevation.bounds.min_lon, elevation.bounds.min_lat, elevation.bounds.max_lon, elevation.bounds.max_lat],
      elevationDecoder: { rScaler: 256, gScaler: 1, bScaler: 1 / 256, offset: -32768 },
      meshMaxError: 4,
      color: [255, 255, 255],
      operation: 'terrain+draw',
    })
  }, [elevation])

  const stationColumnLayer = useMemo(() => {
    return new ColumnLayer<StationPoint>({
      id: 'stations-3d-columns',
      data: stationPoints,
      pickable: true,
      extruded: true,
      diskResolution: 12,
      radius: 280,
      elevationScale: 1,
      getPosition: (d) => [d.lon, d.lat],
      getFillColor: [34, 211, 238, 230],
      getLineColor: [255, 255, 255],
      lineWidthMinPixels: 1,
      getElevation: (d) => d.elevation + 120,
      offset: [0, 0],
    })
  }, [stationPoints])

  const stationTopLayer = useMemo(() => {
    return new ScatterplotLayer<StationPoint>({
      id: 'stations-3d-top',
      data: stationPoints,
      pickable: true,
      radiusUnits: 'meters',
      getPosition: (d) => [d.lon, d.lat, d.elevation + 120],
      getRadius: 220,
      getFillColor: [245, 158, 11, 255],
      getLineColor: [255, 255, 255],
      lineWidthMinPixels: 2,
      stroked: true,
    })
  }, [stationPoints])

  const stationLabelLayer = useMemo(() => {
    return new TextLayer<StationPoint>({
      id: 'stations-3d-labels',
      data: stationPoints,
      getPosition: (d) => [d.lon, d.lat, d.elevation + 180],
      getText: (d) => `${d.name} (${Math.round(d.elevation)} m)`,
      getSize: 12,
      getColor: [255, 255, 255, 255],
      getTextAnchor: 'middle',
      getAlignmentBaseline: 'bottom',
      background: true,
      getBackgroundColor: [15, 23, 42, 200],
      backgroundPadding: [6, 3],
      fontFamily: 'Inter, Arial, sans-serif',
      billboard: true,
      pickable: false,
    })
  }, [stationPoints])

  const layers = useMemo(
    () => [terrainLayer, stationColumnLayer, stationTopLayer, stationLabelLayer].filter(Boolean),
    [terrainLayer, stationColumnLayer, stationTopLayer, stationLabelLayer],
  )

  const mapStyle =
    theme === 'dark'
      ? 'https://basemaps.cartocdn.com/gl/dark-matter-gl-style/style.json'
      : 'https://basemaps.cartocdn.com/gl/positron-gl-style/style.json'

  const elevationStats = useMemo(() => {
    if (!elevation) return null
    const vals = elevation.grid.flat()
    return {
      min: Math.min(...vals),
      max: Math.max(...vals),
      source: elevation.source,
    }
  }, [elevation])

  return (
    <div className="relative -m-4 sm:-m-6 lg:-m-8 h-[calc(100vh-4rem)] overflow-hidden">
      <div className="absolute inset-0">
        <Map
          ref={mapRef}
          {...viewState}
          onMove={(evt) => setViewState(evt.viewState)}
          onLoad={(evt) => ensureMapTransform(evt.target)}
          mapStyle={mapStyle}
          attributionControl={false}
          reuseMaps
          maxPitch={75}
        >
          <NavigationControl position="bottom-right" visualizePitch />
          <DeckOverlay layers={layers} />
        </Map>
      </div>

      <div className="absolute left-4 top-4 w-[340px] max-w-[calc(100%-2rem)]">
        <Card className="p-4 shadow-lg backdrop-blur-md bg-surface/90 border border-border">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary/10 text-primary">
                <Mountain className="h-5 w-5" />
              </div>
              <div>
                <p className="text-sm font-semibold text-fg">Terreno 3D (RF-02)</p>
                <p className="text-[11px] text-fg-muted">Elevación real · SRTM 30m</p>
              </div>
            </div>
            <Badge variant="primary">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse" />
              Real
            </Badge>
          </div>

          <p className="mt-3 text-xs text-fg-muted leading-relaxed">
            Modelo tridimensional del terreno generado con datos reales de elevación (OpenTopoData / SRTM 30m).
            Arrastra para rotar, usa scroll para zoom y shift+arrastrar para desplazar.
          </p>

          <div className="mt-3 space-y-1.5 text-xs">
            <div className="flex items-center justify-between text-fg-muted">
              <span>Fuente</span>
              <span className="font-medium text-fg">{elevation?.source ?? '—'}</span>
            </div>
            <div className="flex items-center justify-between text-fg-muted">
              <span>Resolución</span>
              <span className="font-medium text-fg">{elevation ? `${elevation.resolution}×${elevation.resolution}` : '—'}</span>
            </div>
            <div className="flex items-center justify-between text-fg-muted">
              <span>Elevación min / max</span>
              <span className="font-medium text-fg">
                {elevationStats ? `${formatNumber(elevationStats.min, 0)} m / ${formatNumber(elevationStats.max, 0)} m` : '—'}
              </span>
            </div>
            <div className="flex items-center justify-between text-fg-muted">
              <span>Estaciones</span>
              <span className="font-medium text-fg">{stationPoints.length}</span>
            </div>
          </div>

          {loading && (
            <div className="mt-3 space-y-2">
              <Skeleton className="h-3 w-full" />
              <Skeleton className="h-3 w-2/3" />
              <p className="text-[11px] text-fg-muted">Consultando elevaciones reales…</p>
            </div>
          )}
          {error && (
            <div className="mt-3 rounded-md border border-red-500/30 bg-red-500/10 px-3 py-2 text-xs text-red-300">
              {error}
            </div>
          )}

          <div className="mt-4 flex gap-2">
            <Link
              to="/mapa"
              className="inline-flex flex-1 items-center justify-center gap-2 whitespace-nowrap rounded-md text-sm font-medium h-9 px-3 bg-surface-2 text-fg border border-border hover:bg-surface transition-all duration-200"
            >
              <ArrowLeft className="h-4 w-4" /> Volver al mapa
            </Link>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setViewState(DEFAULT_VIEW)}
              title="Restablecer vista"
            >
              <RotateCcw className="h-4 w-4" />
            </Button>
          </div>
        </Card>

        <div className="mt-3 rounded-lg border border-border bg-surface/85 backdrop-blur px-3 py-2 text-[11px] text-fg-muted shadow-sm">
          <div className="flex items-start gap-2">
            <Info className="h-3.5 w-3.5 mt-0.5 text-primary shrink-0" />
            <p>Las columnas cyan marcan estaciones de monitoreo reales. La altura del terreno corresponde a elevación SRTM 30m (metros sobre el nivel del mar).</p>
          </div>
        </div>
      </div>

      <div className="absolute right-4 top-4">
        <div className="rounded-lg border border-border bg-surface/85 backdrop-blur px-3 py-2 shadow-sm">
          <p className="text-[10px] font-medium text-fg-muted mb-1">Elevación (m)</p>
          <div className="h-2 w-36 rounded-full" style={{ background: 'linear-gradient(90deg,#225537,#4a8c4c,#a69660,#917860,#ebebe6)' }} />
          <div className="mt-1 flex justify-between text-[10px] text-fg-subtle">
            <span>{elevationStats ? formatNumber(elevationStats.min, 0) : '—'}</span>
            <span>{elevationStats ? formatNumber(elevationStats.max, 0) : '—'}</span>
          </div>
        </div>
      </div>
    </div>
  )
}
