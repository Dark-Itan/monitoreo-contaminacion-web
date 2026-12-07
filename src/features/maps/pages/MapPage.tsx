import { useEffect, useMemo, useRef, useState } from 'react'
import Map, { NavigationControl, useControl } from 'react-map-gl/maplibre'
import type { MapRef } from 'react-map-gl/maplibre'
import { MapboxOverlay } from '@deck.gl/mapbox'
import { HeatmapLayer } from '@deck.gl/aggregation-layers'
import { ScatterplotLayer, TextLayer } from '@deck.gl/layers'
import { MapPin, SlidersHorizontal, Layers, Download, RefreshCw, AlertTriangle, Mountain } from 'lucide-react'
import { Link } from 'react-router-dom'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Select } from '@/components/ui/select'
import { Card } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { POLLUTANTS, POLLUTANT_LABELS, type Pollutant } from '@/lib/constants'
import { useUiStore } from '@/store/ui.store'
import { useHeatmap, useCriticalZones } from '../hooks/useMaps'
import { downloadHeatmapPdf, type InterpolationMethod } from '../api/maps.api'
import { toast } from 'sonner'
import { getApiErrorCode, getApiErrorMessage } from '@/api/client'
import { formatNumber } from '@/lib/format'

type HeatPoint = { position: [number, number]; weight: number }

const DEFAULT_VIEW = { longitude: -78.4678, latitude: -0.1807, zoom: 11, pitch: 0, bearing: 0 }

function defaultMapDate() {
  // Fecha con datos de prueba en la BD para mostrar el heatmap por defecto.
  return '2020-12-04'
}

function buildHeatPoints(grid: number[][], bounds: { min_lat: number; max_lat: number; min_lon: number; max_lon: number }): HeatPoint[] {
  const rows = grid.length
  const cols = grid[0]?.length ?? 0
  if (!rows || !cols) return []
  const points: HeatPoint[] = []
  for (let r = 0; r < rows; r++) {
    const row = grid[r]
    for (let c = 0; c < cols; c++) {
      const value = Number(row[c] ?? 0)
      if (!Number.isFinite(value) || value <= 0) continue
      const lat = bounds.min_lat + ((r + 0.5) * (bounds.max_lat - bounds.min_lat)) / rows
      const lon = bounds.min_lon + ((c + 0.5) * (bounds.max_lon - bounds.min_lon)) / cols
      points.push({ position: [lon, lat], weight: value })
    }
  }
  return points
}

const METHOD_OPTIONS = [
  { value: 'IDW', label: 'IDW (Inverso a la distancia)' },
  { value: 'KRIGING', label: 'Kriging' },
]

function DeckGLOverlay(props: { layers: any[]; getTooltip: any }) {
  const overlay = useControl(() => new MapboxOverlay({ interleaved: false }))
  overlay.setProps(props)
  return null
}

// @deck.gl/mapbox lee map.transform.height (API interna de MapLibre). Algunas
// versiones no la exponen; proveemos un shim mÃ­nimo para evitar el crash.
function ensureMapTransform(map: any) {
  if (map.transform && typeof map.transform.height === 'number') return
  const canvas = map.getCanvas?.()
  const h = canvas?.height || map._container?.clientHeight || 1
  const w = canvas?.width || map._container?.clientWidth || 1
  map.transform = {
    ...(map.transform || {}),
    get height() {
      const c = map.getCanvas?.()
      return c?.clientHeight || c?.height || h
    },
    get width() {
      const c = map.getCanvas?.()
      return c?.clientWidth || c?.width || w
    },
    _nearZ: map.transform?._nearZ ?? 0.1,
    _farZ: map.transform?._farZ ?? 1000,
  }
}

export function MapPage() {
  const theme = useUiStore((s) => s.theme)
  const [pollutant, setPollutant] = useState<Pollutant>('PM25')
  const [date, setDate] = useState(defaultMapDate())
  const [method, setMethod] = useState<InterpolationMethod>('IDW')
  const [resolution, setResolution] = useState(50)
  const [threshold, setThreshold] = useState(150)
  const [hour, setHour] = useState('')
  const [showStations, setShowStations] = useState(true)
  const [showHeatmap, setShowHeatmap] = useState(true)
  const [panelOpen, setPanelOpen] = useState(true)
  const [downloading, setDownloading] = useState(false)
  const [viewState, setViewState] = useState(DEFAULT_VIEW)

  const [applied, setApplied] = useState({
    pollutant: 'PM25' as Pollutant,
    date: defaultMapDate(),
    method: 'IDW' as InterpolationMethod,
    resolution: 50,
    threshold: 150,
    hour: '' as string,
  })

  const params = useMemo(
    () => ({
      pollutant: applied.pollutant,
      date: applied.date,
      method: applied.method,
      resolution: applied.resolution,
      ...(applied.hour !== '' ? { hour: Number(applied.hour) } : {}),
    }),
    [applied.pollutant, applied.date, applied.method, applied.resolution, applied.hour],
  )
  const { data, isLoading, isError, error, refetch, isFetching } = useHeatmap(params)
  const { data: critical } = useCriticalZones({ pollutant: applied.pollutant, date: applied.date, threshold: applied.threshold })
  const errorCode = getApiErrorCode(error)
  const noMeasurements = errorCode === 'NO_MEASUREMENTS_FOUND'
  const unsupportedMethod = errorCode === 'UNSUPPORTED_INTERPOLATION_METHOD'

  useEffect(() => {
    if (!data?.bounds) return
    const { min_lat, max_lat, min_lon, max_lon } = data.bounds
    if ([min_lat, max_lat, min_lon, max_lon].some((v) => typeof v !== 'number')) return
    setViewState((v) => ({
      ...v,
      latitude: (min_lat + max_lat) / 2,
      longitude: (min_lon + max_lon) / 2,
      zoom: 11,
    }))
  }, [data?.bounds?.min_lat, data?.bounds?.max_lat, data?.bounds?.min_lon, data?.bounds?.max_lon])

  const heatPoints = useMemo(() => {
    if (!data || noMeasurements) return []
    return buildHeatPoints(data.grid as unknown as number[][], data.bounds)
  }, [data, noMeasurements])

  const stationPoints = !noMeasurements ? (data?.stations ?? []) : []
  const criticalPoints = !noMeasurements ? (critical?.zones ?? []) : []


  const gridStats = useMemo(() => {
    if (!data?.grid?.length) return null
    const vals = data.grid.flat().filter((v): v is number => typeof v === 'number' && Number.isFinite(v))
    if (!vals.length) return null
    const sum = vals.reduce((a, b) => a + b, 0)
    return { min: Math.min(...vals), max: Math.max(...vals), avg: sum / vals.length }
  }, [data])
  const layers = useMemo(() => {
    const list: any[] = []
    if (showHeatmap && heatPoints.length > 0) {
      list.push(
        new HeatmapLayer<HeatPoint>({
          id: 'heatmap',
          data: heatPoints,
          getPosition: (d) => d.position,
          getWeight: (d) => d.weight,
          radiusPixels: Math.max(20, Math.min(60, resolution * 0.8)),
          intensity: 1,
          threshold: 0.03,
          aggregation: 'SUM',
          colorRange: [
            [34, 211, 238, 40],
            [52, 211, 153, 120],
            [250, 204, 21, 160],
            [251, 146, 60, 190],
            [248, 113, 113, 220],
            [239, 68, 68, 245],
          ],
        }),
      )
    }

    if (showStations && stationPoints.length > 0) {
      list.push(
        new ScatterplotLayer({
          id: 'stations',
          data: stationPoints,
          getPosition: (d: any) => [d.lon, d.lat],
          getRadius: 140,
          radiusUnits: 'meters',
          getFillColor: [34, 211, 238, 230],
          getLineColor: [255, 255, 255, 220],
          lineWidthMinPixels: 2,
          stroked: true,
          pickable: true,
        }),
      )
      list.push(
        new TextLayer({
          id: 'station-labels',
          data: stationPoints,
          getPosition: (d: any) => [d.lon, d.lat],
          getText: (d: any) => `${d.name}`,
          getSize: 12,
          getColor: theme === 'dark' ? [230, 237, 247, 230] : [15, 23, 42, 230],
          getTextAnchor: 'start',
          getAlignmentBaseline: 'bottom',
          getPixelOffset: [10, -8],
          fontFamily: 'Inter, sans-serif',
        }),
      )
    }

    if (criticalPoints.length > 0) {
      list.push(
        new ScatterplotLayer({
          id: 'critical-zones',
          data: criticalPoints,
          getPosition: (d: any) => [d.centroid_lon, d.centroid_lat],
          getRadius: 280,
          radiusUnits: 'meters',
          getFillColor: [239, 68, 68, 40],
          getLineColor: [248, 113, 113, 220],
          lineWidthMinPixels: 2,
          stroked: true,
          pickable: true,
        }),
      )
    }
    return list
  }, [heatPoints, stationPoints, criticalPoints, showHeatmap, showStations, resolution, theme])

  const lastToastErrorRef = useRef<string | null>(null)

  const handleRefresh = async () => {
    const next = { pollutant, date, method, resolution, threshold, hour }
    const changed = JSON.stringify(next) !== JSON.stringify(applied)
    if (changed) {
      setApplied(next)
      return
    }
    const result = await refetch()
    if (result.error) {
      const code = getApiErrorCode(result.error)
      if (code === 'UNSUPPORTED_INTERPOLATION_METHOD') {
        return
      }
      if (code === 'NO_MEASUREMENTS_FOUND') return
      toast.error(getApiErrorMessage(result.error))
    }
  }

  useEffect(() => {
    if (!error) {
      lastToastErrorRef.current = null
      return
    }
    const code = getApiErrorCode(error)
    const key = `${code ?? 'unknown'}-${applied.method}-${applied.date}-${applied.pollutant}`
    if (lastToastErrorRef.current === key) return
    if (code === 'UNSUPPORTED_INTERPOLATION_METHOD') {
      lastToastErrorRef.current = key
    }
    // NO_MEASUREMENTS_FOUND: sin toast rojo, solo panel amigable.
  }, [error, applied.method, applied.date, applied.pollutant])

  const mapRef = useRef<MapRef | null>(null)
  const captureRef = useRef<HTMLDivElement | null>(null)

  // Limpieza al desmontar para evitar estado residual de MapLibre/Deck al cambiar de ruta.
  useEffect(() => {
    return () => {
      try {
        mapRef.current?.getMap()?.remove()
      } catch {
        // ignore
      }
      mapRef.current = null
    }
  }, [])

  const handleDownload = async () => {
    try {
      setDownloading(true)

      const map = mapRef.current?.getMap() as unknown as {
        getCanvas: () => HTMLCanvasElement
        once: (ev: string, cb: () => void) => void
        isMoving: () => boolean
        isZooming: () => boolean
        areTilesLoaded: () => boolean
      } | undefined
      if (!map) {
        throw new Error('No se encontr? el mapa para exportar.')
      }

      // Esperar render completo (tiles + idle) para que la captura incluya el mapa base.
      await new Promise<void>((resolve) => {
        const done = () => resolve()
        const ready = () => {
          try {
            if (map.isMoving?.() || map.isZooming?.() || !map.areTilesLoaded?.()) {
              map.once('idle', done)
            } else {
              // frame extra para asegurar overlay deck.gl dibujado
              requestAnimationFrame(() => requestAnimationFrame(done))
            }
          } catch {
            done()
          }
        }
        ready()
        // fallback por si 'idle' no dispara
        setTimeout(done, 1500)
      })

      const baseCanvas = map.getCanvas()
      const container = captureRef.current
      // Componer: canvas base MapLibre + canvas(es) overlay Deck.gl
      const canvases = Array.from(container?.querySelectorAll('canvas') ?? []) as HTMLCanvasElement[]
      const out = document.createElement('canvas')
      out.width = baseCanvas.width
      out.height = baseCanvas.height
      const ctx = out.getContext('2d')
      if (!ctx) throw new Error('No se pudo crear el contexto de captura.')
      ctx.fillStyle = '#0b1220'
      ctx.fillRect(0, 0, out.width, out.height)
      // dibujar base primero, luego overlays (deck.gl) encima
      const ordered = [baseCanvas, ...canvases.filter((c) => c !== baseCanvas)]
      const seen = new Set<HTMLCanvasElement>()
      for (const c of ordered) {
        if (seen.has(c)) continue
        seen.add(c)
        if (c.width === 0 || c.height === 0) continue
        try {
          ctx.drawImage(c, 0, 0, out.width, out.height)
        } catch {
          // ignore tainted canvas
        }
      }

      const imageBase64 = out.toDataURL('image/png')

      const blob = await downloadHeatmapPdf({
        ...params,
        image_base64: imageBase64,
      })
      const url = URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = `heatmap-${applied.pollutant}-${applied.date}.pdf`
      document.body.appendChild(a)
      a.click()
      a.remove()
      URL.revokeObjectURL(url)
      toast.success('Reporte PDF descargado.')
    } catch (e) {
      toast.error(getApiErrorMessage(e))
    } finally {
      setDownloading(false)
    }
  }

  const mapStyle =
    theme === 'dark'
      ? 'https://basemaps.cartocdn.com/gl/dark-matter-gl-style/style.json'
      : 'https://basemaps.cartocdn.com/gl/positron-gl-style/style.json'

  return (
    <div className="relative -m-4 sm:-m-6 lg:-m-8 h-[calc(100vh-4rem)] overflow-hidden">
      <div ref={captureRef} className="absolute inset-0">
        <Map
          key="mapa-2d"
          ref={mapRef}
          {...viewState}
          onMove={(evt) => setViewState(evt.viewState)}
          onLoad={(evt) => ensureMapTransform(evt.target)}
          mapStyle={mapStyle}
          attributionControl={false}
          reuseMaps={false}
          {...({ preserveDrawingBuffer: true } as any)}
        >
          <NavigationControl position="bottom-right" showCompass={false} />
          <DeckGLOverlay
            layers={layers}
            getTooltip={({ object }: any) => {
              if (!object) return null
              if (object.name && object.value !== undefined) {
                return { text: `${object.name}\n${POLLUTANT_LABELS[pollutant]}: ${Number(object.value).toFixed(2)}` }
              }
              if (object.max_value !== undefined) {
                return { text: `Zona crÃ­tica\nMÃ¡x: ${Number(object.max_value).toFixed(2)}\nCeldas: ${object.cell_count}` }
              }
              return null
            }}
          />
        </Map>
      </div>

      {/* Panel flotante */}
      <div className={`absolute top-4 left-4 z-10 transition-all duration-300 ${panelOpen ? 'w-[340px] max-w-[calc(100vw-2rem)]' : 'w-auto'}`}>
        <Card className="bg-surface/92 backdrop-blur-md border-border/80 shadow-[0_16px_50px_-12px_rgba(0,0,0,0.35)]">
          <div className="p-4 border-b border-border flex items-center justify-between gap-3">
            <div className="flex items-center gap-2 min-w-0">
              <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary-soft text-primary shrink-0">
                <SlidersHorizontal className="h-4 w-4" />
              </div>
              <div className="min-w-0">
                <p className="text-sm font-semibold text-fg">Filtros del mapa</p>
                <p className="text-[11px] text-fg-muted truncate">Heatmap y zonas crÃ­ticas</p>
              </div>
            </div>
            <Button variant="ghost" size="icon-sm" onClick={() => setPanelOpen((v) => !v)} aria-label="Mostrar/ocultar panel">
              <Layers className="h-4 w-4" />
            </Button>
          </div>

          {panelOpen && (
            <div className="p-4 space-y-4">
              <Select label="Contaminante" value={pollutant} onChange={(e) => setPollutant(e.target.value as Pollutant)} options={POLLUTANTS.map((p) => ({ value: p, label: `${POLLUTANT_LABELS[p]} (${p})` }))} />
              <div className="grid grid-cols-2 gap-2">
                <Input label="Fecha (UTC)" type="date" value={date} onChange={(e) => setDate(e.target.value)} />
                <Input label="Hora (UTC)" type="number" min={0} max={23} placeholder="Todas" value={hour} onChange={(e) => setHour(e.target.value)} />
              </div>
              <Select label="MÃ©todo de interpolaciÃ³n" value={method} onChange={(e) => setMethod(e.target.value as InterpolationMethod)} options={METHOD_OPTIONS} />
              <Input label="ResoluciÃ³n (2-200)" type="number" min={2} max={200} value={resolution} onChange={(e) => setResolution(Math.max(2, Math.min(200, Number(e.target.value) || 50)))} />
              <Input label="Umbral zona crÃ­tica" type="number" min={0} step="any" value={threshold} onChange={(e) => setThreshold(Math.max(0, Number(e.target.value) || 0))} />

              <div className="flex items-center gap-2 pt-1">
                <label className="flex items-center gap-2 text-sm text-fg-muted cursor-pointer">
                  <input type="checkbox" checked={showHeatmap} onChange={(e) => setShowHeatmap(e.target.checked)} className="rounded border-border accent-cyan-500" />
                  Heatmap
                </label>
                <label className="flex items-center gap-2 text-sm text-fg-muted cursor-pointer ml-3">
                  <input type="checkbox" checked={showStations} onChange={(e) => setShowStations(e.target.checked)} className="rounded border-border accent-cyan-500" />
                  Estaciones
                </label>
              </div>

              <div className="flex gap-2 pt-1">
                <Button variant="secondary" fullWidth onClick={handleRefresh} loading={isFetching} leftIcon={<RefreshCw className="h-4 w-4" />}>Actualizar</Button>
                <Button variant="outline" fullWidth onClick={handleDownload} loading={downloading} leftIcon={<Download className="h-4 w-4" />}>PDF</Button>
              </div>
              <Link
                to="/mapa/terreno"
                className="inline-flex w-full items-center justify-center gap-2 whitespace-nowrap rounded-md text-sm font-medium h-10 px-4 border border-primary/30 text-primary hover:bg-primary/10 transition-all duration-200"
              >
                <Mountain className="h-4 w-4" />
                Ver Terreno 3D
              </Link>

              <div className="text-xs text-fg-muted space-y-1 pt-1 border-t border-border">
                <p>
                  <span className="text-fg">Estado:</span>{' '}
                  {isLoading
                    ? 'Cargando...'
                    : noMeasurements
                      ? 'Sin mediciones para esta fecha'
                      : unsupportedMethod
                        ? 'Método de interpolación no disponible'
                        : isError
                          ? 'Error al cargar'
                          : data
                            ? 'Datos cargados'
                            : 'Sin consulta'}
                </p>
                {noMeasurements && (
                  <p className="text-warning">No hay mediciones para la fecha seleccionada.</p>
                )}
                {unsupportedMethod && (
                  <p className="text-warning">Método de interpolación no disponible para estos datos.</p>
                )}
                {data && !noMeasurements && (
                  <>
                    <p><span className="text-fg">Puntos grid:</span> {heatPoints.length} · <span className="text-fg">Estaciones:</span> {stationPoints.length}</p>
                    <p><span className="text-fg">Interpolado:</span> {data.is_interpolated ? 'Sí' : 'No'} · <span className="text-fg">Método:</span> {data.method}</p>
                    {gridStats && (
                      <p><span className="text-fg">Min/Prom/Max:</span> {formatNumber(gridStats.min, 1)} / {formatNumber(gridStats.avg, 1)} / {formatNumber(gridStats.max, 1)}</p>
                    )}
                  </>
                )}
              </div>
            </div>
          )}
        </Card>
      </div>

      {/* Leyenda */}
      <div className="absolute bottom-4 left-4 z-10">
        <Card className="bg-surface/92 backdrop-blur-md border-border/80 p-4 w-[260px] max-w-[calc(100vw-2rem)]">
          <p className="text-xs font-semibold text-fg mb-3 flex items-center gap-2"><MapPin className="h-3.5 w-3.5 text-primary" />Leyenda</p>
          <div className="space-y-2">
            <div>
              <div className="h-2.5 rounded-full bg-gradient-to-r from-cyan-300 via-yellow-300 via-orange-400 to-red-500" />
              <div className="mt-1 flex justify-between text-[10px] text-fg-muted"><span>Bajo</span><span>Alto</span></div>
            </div>
            <div className="flex items-center gap-2 text-xs text-fg-muted"><span className="h-2.5 w-2.5 rounded-full bg-cyan-400 border border-white/60" />EstaciÃ³n de monitoreo</div>
            <div className="flex items-center gap-2 text-xs text-fg-muted"><span className="h-2.5 w-2.5 rounded-full border-2 border-red-400 bg-red-400/20" />Zona crÃ­tica (centroide)</div>
          </div>
        </Card>
      </div>

      {/* Estado */}
      <div className="absolute top-4 right-4 z-10 flex flex-col gap-2 items-end">
        <Badge variant="primary" className="bg-surface/90 backdrop-blur-md border-primary/20 shadow-card">
          <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse" />
          {POLLUTANT_LABELS[applied.pollutant]} Â· {applied.date}
        </Badge>
        {noMeasurements && (
          <div className="rounded-lg border border-warning/30 bg-warning-soft/95 backdrop-blur px-3 py-2 text-xs text-warning shadow-card max-w-[280px]">
            No hay mediciones para la fecha seleccionada.
          </div>
        )}
        {unsupportedMethod && (
          <div className="rounded-lg border border-warning/30 bg-warning-soft/95 backdrop-blur px-3 py-2 text-xs text-warning shadow-card max-w-[280px]">
          </div>
        )}
        {isError && !noMeasurements && !unsupportedMethod && (
          <div className="rounded-lg border border-danger/30 bg-danger-soft/95 backdrop-blur px-3 py-2 text-xs text-danger flex items-center gap-2 shadow-card">
            <AlertTriangle className="h-4 w-4" />
            No se pudo cargar el heatmap.
          </div>
        )}
        {!isLoading && !isError && data && heatPoints.length === 0 && (
          <div className="rounded-lg border border-warning/30 bg-warning-soft/95 backdrop-blur px-3 py-2 text-xs text-warning shadow-card max-w-[260px]">
            No hay datos de grid para mostrar en esta fecha/contaminante.
          </div>
        )}
      </div>

      <div className="absolute bottom-4 right-16 z-10">
        <div className="rounded-lg bg-surface/85 backdrop-blur border border-border px-3 py-2 text-[11px] text-fg-muted shadow-card">
          Aeris Map Â· {data?.is_interpolated ? 'Interpolado' : 'Datos reales'}
        </div>
      </div>
    </div>
  )
}

