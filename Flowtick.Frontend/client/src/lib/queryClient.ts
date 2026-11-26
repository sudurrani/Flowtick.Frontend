import { QueryClient } from '@tanstack/react-query'
import { parseApiError } from './apiError'

// Server data lives in this cache (projects, tasks, members...). Screens read it with useQuery and
// change it with useMutation, then invalidate the keys they touched so every page shows the result.
export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 30_000,
      refetchOnWindowFocus: false,
      // A 4xx will not fix itself by asking again; only retry network and server failures, once.
      retry: (failureCount, error) => {
        const { status } = parseApiError(error)
        return (status === null || status >= 500) && failureCount < 1
      },
    },
  },
})
