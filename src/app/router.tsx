import { RootLayout } from '@/components/layout/RootLayout'
import { HomePage } from '@/features/home/components/HomePage'
import { lazy } from 'react'
import { createBrowserRouter } from 'react-router-dom'

const GpxEditorPage = lazy(
  () => import('@/features/gpx-editor/components/GpxEditorPage')
)

const NotFoundPage = lazy(
  () => import('@/features/misc/components/NotFoundPage')
)

export const router = createBrowserRouter([
  {
    element: <RootLayout />,
    children: [
      { index: true, element: <HomePage /> },
      { path: 'gpx-editor', element: <GpxEditorPage /> },
      { path: '*', element: <NotFoundPage /> },
    ],
  },
])
