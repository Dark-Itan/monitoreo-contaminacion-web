import { useState } from 'react'
import { Upload, FileSpreadsheet, AlertCircle } from 'lucide-react'
import { Modal } from '@/components/ui/modal'
import { Button } from '@/components/ui/button'
import { useImportMeasurements } from '../hooks/useMeasurements'
import type { ImportResult } from '@/api/types'

interface Props {
  open: boolean
  onClose: () => void
}

export function MeasurementImportModal({ open, onClose }: Props) {
  const [file, setFile] = useState<File | null>(null)
  const [result, setResult] = useState<ImportResult | null>(null)
  const importMutation = useImportMeasurements()

  const handleClose = () => {
    setFile(null)
    setResult(null)
    onClose()
  }

  const handleImport = async () => {
    if (!file) return
    const res = await importMutation.mutateAsync(file)
    setResult(res)
  }

  return (
    <Modal
      open={open}
      onClose={handleClose}
      title="Importar mediciones (CSV)"
      description="Carga un archivo CSV con columnas: station_code, pollutant, value, unit, measured_at."
      size="lg"
    >
      <div className="space-y-5">
        <label className="flex flex-col items-center justify-center gap-3 rounded-xl border border-dashed border-border bg-surface-2/40 px-6 py-10 text-center cursor-pointer hover:border-primary/40 hover:bg-primary-soft/30 transition-colors">
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-primary-soft text-primary">
            {file ? <FileSpreadsheet className="h-6 w-6" /> : <Upload className="h-6 w-6" />}
          </div>
          <div>
            <p className="text-sm font-medium text-fg">{file ? file.name : 'Selecciona un archivo CSV'}</p>
            <p className="mt-1 text-xs text-fg-muted">
              {file ? `${(file.size / 1024).toFixed(1)} KB` : 'Formato esperado por el contrato (CSV)'}
            </p>
          </div>
          <input
            type="file"
            accept=".csv,text/csv"
            className="hidden"
            onChange={(e) => {
              setResult(null)
              setFile(e.target.files?.[0] ?? null)
            }}
          />
        </label>

        {result && (
          <div className="rounded-lg border border-border bg-surface-2/40 p-4 space-y-3">
            <div className="flex flex-wrap gap-4 text-sm">
              <span className="text-success">Insertadas: <strong>{result.inserted}</strong></span>
              <span className="text-danger">Errores: <strong>{result.errors.length}</strong></span>
            </div>
            {result.errors.length > 0 && (
              <div className="space-y-2">
                <p className="text-xs font-medium text-fg-muted flex items-center gap-1.5"><AlertCircle className="h-3.5 w-3.5" />Detalle de errores</p>
                <div className="max-h-40 overflow-auto rounded-md border border-border bg-surface">
                  <table className="w-full text-xs">
                    <thead className="bg-surface-2">
                      <tr>
                        <th className="px-3 py-2 text-left text-fg-muted">Fila</th>
                        <th className="px-3 py-2 text-left text-fg-muted">Motivo</th>
                      </tr>
                    </thead>
                    <tbody>
                      {result.errors.map((err, i) => (
                        <tr key={`${err.row}-${i}`} className="border-t border-border">
                          <td className="px-3 py-2 text-fg-muted">{err.row}</td>
                          <td className="px-3 py-2 text-fg">{err.reason}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </div>
        )}

        <div className="flex justify-end gap-3">
          <Button variant="secondary" onClick={handleClose}>Cerrar</Button>
          <Button onClick={handleImport} loading={importMutation.isPending} disabled={!file}>
            Importar
          </Button>
        </div>
      </div>
    </Modal>
  )
}
