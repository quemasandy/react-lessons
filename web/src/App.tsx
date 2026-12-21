import { QueryClientProvider } from '@tanstack/react-query'
import { RouterProvider } from '@tanstack/react-router'
import { ThemeProvider } from './app/ThemeProvider'
import { storeQueryClient } from './app/client'
import { router } from './routes/router'

export default function App() {
  return (
    <ThemeProvider>
      <QueryClientProvider client={storeQueryClient}>
        <RouterProvider router={router} />
      </QueryClientProvider>
    </ThemeProvider>
  )
}
