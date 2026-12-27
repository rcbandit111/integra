import { useCallback, useEffect, useRef, useState } from 'react'
import type { ListParams, PageResponse } from '../api/types'

const PAGE_SIZE = 10

export function usePagedList<T>(
  loader: (params: ListParams) => Promise<PageResponse<T>>,
  reloadKey: string,
) {
  const loaderRef = useRef(loader)
  const [name, setName] = useState('')
  const [createdAt, setCreatedAt] = useState('')
  const [items, setItems] = useState<T[]>([])
  const [total, setTotal] = useState(0)
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(true)
  const [loadingMore, setLoadingMore] = useState(false)

  useEffect(() => {
    loaderRef.current = loader
  }, [loader])

  const loadPage = useCallback(
    async (offset: number, append: boolean) => {
      if (append) {
        setLoadingMore(true)
      } else {
        setLoading(true)
      }
      setError(null)
      try {
        const page = await loaderRef.current({
          name: name.trim() || undefined,
          createdAt: createdAt || undefined,
          offset,
          limit: PAGE_SIZE,
        })
        setTotal(page.total)
        setItems((current) => (append ? [...current, ...page.items] : page.items))
      } catch (caught) {
        if (!append) {
          setItems([])
          setTotal(0)
        }
        setError(caught instanceof Error ? caught.message : 'Unexpected error')
      } finally {
        setLoading(false)
        setLoadingMore(false)
      }
    },
    [createdAt, name],
  )

  useEffect(() => {
    void loadPage(0, false)
  }, [loadPage, reloadKey])

  return {
    name,
    setName,
    createdAt,
    setCreatedAt,
    items,
    total,
    error,
    loading,
    loadingMore,
    hasMore: items.length < total,
    reload: () => loadPage(0, false),
    loadMore: () => loadPage(items.length, true),
  }
}
