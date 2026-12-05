import { RouterProvider } from 'react-router-dom'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { Toaster } from 'sonner'
import { router } from '@/routes'
import { useUiStore } from '@/store/ui.store'

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      refetchOnWindowFocus: false,
      retry: 1,
      staleTime: 30_000,
    },
  },
})

export function App() {
  const theme = useUiStore((s) => s.theme)

  return (
    <QueryClientProvider client={queryClient}>
      <RouterProvider router={router} />
      <Toaster
        position="top-right"
        theme={theme}
        richColors
        closeButton
        toastOptions={{
          style: { fontFamily: 'Inter, ui-sans-serif, system-ui, sans-serif' },
        }}
      />
    </QueryClientProvider>
  )
}
