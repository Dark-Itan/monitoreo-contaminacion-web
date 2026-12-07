import { createBrowserRouter, Navigate } from 'react-router-dom'
import { ProtectedRoute } from './ProtectedRoute'
import { AdminRoute } from './AdminRoute'
import { AppLayout } from '@/components/layout/AppLayout'
import { LoginPage } from '@/features/auth/pages/LoginPage'
import { DashboardPage } from '@/features/dashboard/pages/DashboardPage'
import { MapPage } from '@/features/maps/pages/MapPage'
import { TerrainPage } from '@/features/geo/pages/TerrainPage'
import { StationsPage } from '@/features/stations/pages/StationsPage'
import { MeasurementsPage } from '@/features/measurements/pages/MeasurementsPage'
import { MeteorologyPage } from '@/features/meteorology/pages/MeteorologyPage'
import { AnalyticsPage } from '@/features/analytics/pages/AnalyticsPage'
import { UsersPage } from '@/features/users/pages/UsersPage'
import { GeographyPage } from '@/features/geography/pages/GeographyPage'

export const router = createBrowserRouter([
  {
    path: '/login',
    element: <LoginPage />,
  },
  {
    element: <ProtectedRoute />,
    children: [
      {
        element: <AppLayout />,
        children: [
          { path: '/', element: <DashboardPage /> },
          { path: '/mapa', element: <MapPage /> },
          { path: '/mapa/terreno', element: <TerrainPage /> },
          { path: '/estaciones', element: <StationsPage /> },
          { path: '/mediciones', element: <MeasurementsPage /> },
          { path: '/meteorologia', element: <MeteorologyPage /> },
          { path: '/analitica', element: <AnalyticsPage /> },
          {
            path: '/geografia',
            element: (
              <AdminRoute>
                <GeographyPage />
              </AdminRoute>
            ),
          },
          {
            path: '/usuarios',
            element: (
              <AdminRoute>
                <UsersPage />
              </AdminRoute>
            ),
          },
        ],
      },
    ],
  },
  {
    path: '*',
    element: <Navigate to="/" replace />,
  },
])
