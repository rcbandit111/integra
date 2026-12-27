import { useCallback, useEffect, useRef, useState } from 'react'

export function useAsync<T>(loader: () => Promise<T>, reloadKey: string) {
  const loaderRef = useRef(loader)
  const [data, setData] = useState<T | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(true)
  const [reloadCount, setReloadCount] = useState(0)

  useEffect(() => {
    loaderRef.current = loader
  }, [loader])

  const reload = useCallback(() => {
    setReloadCount((count) => count + 1)
  }, [])

  useEffect(() => {
    let cancelled = false

    async function load() {
      setLoading(true)
      setError(null)
      try {
        const result = await loaderRef.current()
        if (!cancelled) {
          setData(result)
        }
      } catch (caught) {
        if (!cancelled) {
          setData(null)
          setError(caught instanceof Error ? caught.message : 'Unexpected error')
        }
      } finally {
        if (!cancelled) {
          setLoading(false)
        }
      }
    }

    void load()
    return () => {
      cancelled = true
    }
  }, [reloadKey, reloadCount])

  return { data, error, loading, reload, setData }
}
