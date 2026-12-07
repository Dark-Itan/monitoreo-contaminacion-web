import { useMemo, useState } from 'react'
import Map, { Marker, NavigationControl, Source, Layer } from 'react-map-gl/maplibre'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { Globe, MapPin, Pencil, Plus, Save, Trash2, X, RefreshCw, Download } from 'lucide-react'
import { toast } from 'sonner'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { EmptyState } from '@/components/shared/EmptyState'
import { Modal } from '@/components/ui/modal'
import { Skeleton } from '@/components/ui/skeleton'
import { useUiStore } from '@/store/ui.store'
import { getApiErrorMessage } from '@/api/client'
import { createGeoPoint, createGeoPolygon, deleteGeoPoint, deleteGeoPolygon, listGeoPoints, listGeoPolygons, updateGeoPoint, type GeoPoint } from '../api/geography.api'
import * as XLSX from 'xlsx'

type PointForm = { name: string; lat: string; lon: string; elevation_m: string }
const emptyForm: PointForm = { name: '', lat: '', lon: '', elevation_m: '' }

export function GeographyPage() {
  const theme = useUiStore((s) => s.theme)
  const qc = useQueryClient()
  const [form, setForm] = useState<PointForm>(emptyForm)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [drawing, setDrawing] = useState(false)
  const [polyName, setPolyName] = useState('Zona de estudio')
  const [vertices, setVertices] = useState<Array<[number, number]>>([]) // [lon,lat]
  const [polygonToDelete, setPolygonToDelete] = useState<{ id: string; name: string } | null>(null)

  const pointsQuery = useQuery({ queryKey: ['geo', 'points'], queryFn: listGeoPoints })
  const polysQuery = useQuery({ queryKey: ['geo', 'polygons'], queryFn: listGeoPolygons })

  const createPoint = useMutation({
    mutationFn: createGeoPoint,
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['geo', 'points'] }); toast.success('Punto creado.'); setForm(emptyForm) },
    onError: (e) => toast.error(getApiErrorMessage(e)),
  })
  const updatePoint = useMutation({
    mutationFn: ({ id, payload }: { id: string; payload: Partial<GeoPoint> }) => updateGeoPoint(id, payload),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['geo', 'points'] }); toast.success('Punto actualizado.'); setEditingId(null); setForm(emptyForm) },
    onError: (e) => toast.error(getApiErrorMessage(e)),
  })
  const deletePointMut = useMutation({
    mutationFn: deleteGeoPoint,
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['geo', 'points'] }); toast.success('Punto eliminado.') },
    onError: (e) => toast.error(getApiErrorMessage(e)),
  })
  const createPoly = useMutation({
    mutationFn: createGeoPolygon,
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['geo', 'polygons'] }); toast.success('Polígono guardado.'); setVertices([]); setDrawing(false) },
    onError: (e) => toast.error(getApiErrorMessage(e)),
  })

  const deletePolyMut = useMutation({
    mutationFn: deleteGeoPolygon,
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['geo', 'polygons'] }); toast.success('Polígono eliminado.') },
    onError: (e) => toast.error(getApiErrorMessage(e)),
  })

  const points = pointsQuery.data ?? []
  const polygons = polysQuery.data ?? []

  const center = useMemo(() => {
    if (points.length) return { longitude: points[0].lon, latitude: points[0].lat, zoom: 11 }
    if (polygons.length && polygons[0].coordinates.length) return { longitude: polygons[0].coordinates[0][0], latitude: polygons[0].coordinates[0][1], zoom: 11 }
    return { longitude: -93.1156, latitude: 16.7538, zoom: 11 }
  }, [points, polygons])

  const startEdit = (p: GeoPoint) => {
    setEditingId(p.id)
    setForm({ name: p.name, lat: String(p.lat), lon: String(p.lon), elevation_m: String(p.elevation_m) })
  }

  const submitPoint = () => {
    const payload = { name: form.name.trim(), lat: Number(form.lat), lon: Number(form.lon), elevation_m: Number(form.elevation_m) }
    if (!payload.name || !Number.isFinite(payload.lat) || !Number.isFinite(payload.lon) || !Number.isFinite(payload.elevation_m)) {
      toast.error('Completa nombre, lat, lon y elevación con valores válidos.')
      return
    }
    if (editingId) updatePoint.mutate({ id: editingId, payload })
    else createPoint.mutate(payload)
  }

  const handleExportExcel = () => {
    if (points.length === 0) {
      toast.warning('No hay puntos para exportar')
      return
    }
    const pointRows = points.map((p) => ({ Nombre: p.name, Latitud: p.lat, Longitud: p.lon, Elevacion_m: p.elevation_m }))
    const polyRows = polygons.map((p) => ({ Nombre: p.name, Coordenadas: JSON.stringify(p.coordinates) }))
    const wb = XLSX.utils.book_new()
    XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(pointRows), 'Puntos')
    XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(polyRows), 'Poligonos')
    XLSX.writeFile(wb, `geografia-${new Date().toISOString().slice(0,10)}.xlsx`)
  }

  const savePolygon = () => {
    if (vertices.length < 3) { toast.error('Agrega al menos 3 vértices.'); return }
    const coords = [...vertices, vertices[0]] // cerrar
    createPoly.mutate({ name: polyName.trim() || 'Zona de estudio', coordinates: coords })
  }

  const mapStyle = theme === 'dark'
    ? 'https://basemaps.cartocdn.com/gl/dark-matter-gl-style/style.json'
    : 'https://basemaps.cartocdn.com/gl/positron-gl-style/style.json'

  const draftGeoJson = useMemo(() => {
    if (vertices.length < 2) return null
    return {
      type: 'FeatureCollection' as const,
      features: [{
        type: 'Feature' as const,
        geometry: { type: 'LineString' as const, coordinates: vertices },
        properties: {},
      }],
    }
  }, [vertices])

  const polysGeoJson = useMemo(() => ({
    type: 'FeatureCollection' as const,
    features: polygons.map((p) => ({
      type: 'Feature' as const,
      geometry: { type: 'Polygon' as const, coordinates: [p.coordinates] },
      properties: { name: p.name },
    })),
  }), [polygons])

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-semibold tracking-tight text-fg flex items-center gap-2"><Globe className="h-6 w-6 text-primary" />Geografía</h2>
        <p className="mt-1 text-sm text-fg-muted">Gestiona puntos geográficos y delimita zonas de estudio con polígonos.</p>
      </div>

      <div className="grid gap-6 xl:grid-cols-[420px_1fr]">
        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>{editingId ? 'Editar punto' : 'Nuevo punto'}</CardTitle>
              <CardDescription>CRUD de puntos geográficos (lat, lon, elevación).</CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              <Input label="Nombre" value={form.name} onChange={(e) => setForm((s) => ({ ...s, name: e.target.value }))} placeholder="Punto A" />
              <div className="grid grid-cols-3 gap-2">
                <Input label="Lat" type="number" step="any" value={form.lat} onChange={(e) => setForm((s) => ({ ...s, lat: e.target.value }))} />
                <Input label="Lon" type="number" step="any" value={form.lon} onChange={(e) => setForm((s) => ({ ...s, lon: e.target.value }))} />
                <Input label="Elevación (m)" type="number" step="any" value={form.elevation_m} onChange={(e) => setForm((s) => ({ ...s, elevation_m: e.target.value }))} />
              </div>
              <div className="flex gap-2">
                <Button variant="secondary" fullWidth onClick={submitPoint} loading={createPoint.isPending || updatePoint.isPending} leftIcon={editingId ? <Save className="h-4 w-4" /> : <Plus className="h-4 w-4" />}>
                  {editingId ? 'Guardar cambios' : 'Crear punto'}
                </Button>
                {editingId && <Button variant="ghost" onClick={() => { setEditingId(null); setForm(emptyForm) }}><X className="h-4 w-4" /></Button>}
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex-row items-start justify-between space-y-0 gap-2">
              <div>
                <CardTitle>Puntos</CardTitle>
                <CardDescription>{points.length} registrados</CardDescription>
              </div>
              <div className="flex items-center gap-1">
                <Button variant="ghost" size="sm" onClick={handleExportExcel} className="gap-1"><Download className="h-3.5 w-3.5" />Exportar a Excel</Button>
                <Button variant="ghost" size="sm" onClick={() => pointsQuery.refetch()} className="gap-1"><RefreshCw className={`h-3.5 w-3.5 ${pointsQuery.isFetching ? 'animate-spin' : ''}`} />Actualizar</Button>
              </div>
            </CardHeader>
            <CardContent>
              {(pointsQuery.isLoading || pointsQuery.isFetching) ? <Skeleton className="h-24 w-full" /> : points.length === 0 ? (
                <EmptyState icon={MapPin} title="Sin puntos" description="Crea el primer punto geográfico." className="py-6" />
              ) : (
                <Table>
                  <TableHeader><TableRow><TableHead>Nombre</TableHead><TableHead>Lat/Lon</TableHead><TableHead className="text-right">Acciones</TableHead></TableRow></TableHeader>
                  <TableBody>
                    {points.map((p) => (
                      <TableRow key={p.id}>
                        <TableCell className="font-medium">{p.name}</TableCell>
                        <TableCell className="text-xs text-fg-muted">{p.lat.toFixed(4)}, {p.lon.toFixed(4)}</TableCell>
                        <TableCell className="text-right">
                          <div className="flex justify-end gap-1">
                            <Button variant="ghost" size="icon-sm" onClick={() => startEdit(p)} aria-label="Editar"><Pencil className="h-4 w-4" /></Button>
                            <Button variant="ghost" size="icon-sm" onClick={() => deletePointMut.mutate(p.id)} aria-label="Eliminar"><Trash2 className="h-4 w-4 text-danger" /></Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              )}
            </CardContent>
          </Card>
        </div>

        <Card className="min-h-[620px]">
          <CardHeader className="flex-row items-start justify-between space-y-0 gap-3">
            <div>
              <CardTitle>Mapa / Polígonos de zona</CardTitle>
              <CardDescription>
                {drawing ? 'Modo dibujo: haz clic en el mapa para agregar vértices.' : 'Activa "Dibujar polígono" y haz clic en el mapa para delimitar una zona.'}
              </CardDescription>
            </div>
            <div className="flex gap-2">
              <Button variant={drawing ? 'secondary' : 'outline'} size="sm" onClick={() => setDrawing((v) => !v)}>{drawing ? 'Dibujando…' : 'Dibujar polígono'}</Button>
              <Button variant="ghost" size="sm" onClick={() => polysQuery.refetch()} className="gap-1"><RefreshCw className={`h-3.5 w-3.5 ${polysQuery.isFetching ? 'animate-spin' : ''}`} />Actualizar</Button>
            </div>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="flex gap-2">
              <Input label="Nombre del polígono" value={polyName} onChange={(e) => setPolyName(e.target.value)} />
              <div className="flex items-end gap-2">
                <Button variant="secondary" onClick={savePolygon} loading={createPoly.isPending} leftIcon={<Save className="h-4 w-4" />}>Guardar</Button>
              </div>
            </div>
            <div className="text-xs text-fg-muted">Vértices: {vertices.length} {vertices.length >= 3 ? '(listo para guardar)' : '(mínimo 3)'}</div>
            {(polysQuery.isFetching && !polysQuery.isLoading) ? (
              <Skeleton className="h-[460px] w-full rounded-xl" />
            ) : (
            <div className="h-[460px] rounded-xl overflow-hidden border border-border">
              <Map
                initialViewState={center}
                mapStyle={mapStyle}
                attributionControl={false}
                onClick={(e) => {
                  if (!drawing) return
                  const { lng, lat } = e.lngLat
                  setVertices((v) => [...v, [lng, lat]])
                }}
                cursor={drawing ? 'crosshair' : 'grab'}
              >
                <NavigationControl position="bottom-right" />
                {points.map((p) => (
                  <Marker key={p.id} longitude={p.lon} latitude={p.lat} anchor="bottom">
                    <div title={p.name} className="flex flex-col items-center">
                      <div className="rounded-md bg-surface/90 border border-border px-1.5 py-0.5 text-[10px] text-fg shadow">{p.name}</div>
                      <MapPin className="h-5 w-5 text-cyan-400 drop-shadow" />
                    </div>
                  </Marker>
                ))}
                {polysGeoJson.features.length > 0 && (
                  <Source id="polys" type="geojson" data={polysGeoJson as any}>
                    <Layer id="polys-fill" type="fill" paint={{ 'fill-color': '#22d3ee', 'fill-opacity': 0.18 }} />
                    <Layer id="polys-line" type="line" paint={{ 'line-color': '#22d3ee', 'line-width': 2 }} />
                  </Source>
                )}
                {draftGeoJson && (
                  <Source id="draft" type="geojson" data={draftGeoJson as any}>
                    <Layer id="draft-line" type="line" paint={{ 'line-color': '#f59e0b', 'line-width': 2, 'line-dasharray': [2, 2] }} />
                  </Source>
                )}
                {vertices.map((v, i) => (
                  <Marker key={`v-${i}`} longitude={v[0]} latitude={v[1]} anchor="center">
                    <div className="h-2.5 w-2.5 rounded-full bg-amber-400 border border-white" />
                  </Marker>
                ))}
              </Map>
            </div>
            )}
            <div className="space-y-2">
              <div className="text-xs text-fg-muted">Polígonos guardados: {polygons.length}</div>
              {polygons.length > 0 && (
                <div className="space-y-2">
                  {polygons.map((poly) => (
                    <div key={poly.id} className="flex items-center justify-between rounded-lg border border-border bg-surface-2/40 px-3 py-2">
                      <div className="min-w-0">
                        <p className="text-sm font-medium text-fg truncate">{poly.name}</p>
                        <p className="text-xs text-fg-muted">{Math.max(0, (poly.coordinates?.length ?? 0) - 1)} vértices</p>
                      </div>
                      <Button variant="ghost" size="icon-sm" onClick={() => setPolygonToDelete({ id: poly.id, name: poly.name })} aria-label="Eliminar polígono" title="Eliminar polígono" className="text-fg-muted hover:text-danger">
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      </div>

      <Modal
        open={Boolean(polygonToDelete)}
        onClose={() => setPolygonToDelete(null)}
        title="Eliminar polígono"
        description="Esta acción no se puede deshacer."
        size="sm"
      >
        <div className="space-y-5">
          <p className="text-sm text-fg-muted">
            ¿Estás seguro de que deseas eliminar este polígono{polygonToDelete ? ` "${polygonToDelete.name}"` : ''}?
          </p>
          <div className="flex justify-end gap-3">
            <Button variant="secondary" onClick={() => setPolygonToDelete(null)}>Cancelar</Button>
            <Button
              variant="danger"
              loading={deletePolyMut.isPending}
              onClick={async () => {
                if (!polygonToDelete) return
                await deletePolyMut.mutateAsync(polygonToDelete.id)
                setPolygonToDelete(null)
              }}
            >
              Eliminar
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  )
}
