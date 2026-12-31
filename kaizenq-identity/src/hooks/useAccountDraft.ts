import { useCallback, useEffect, useRef, useState } from 'react'

export type SaveState = 'saving' | 'saved_cloud' | 'saved_local' | 'offline' | 'error'

interface Draft {
  updatedAt: string
}

export interface DraftSource<T extends Draft, Row extends { updated_at: string }> {
  empty: T
  /** Null when this browser holds no draft. */
  readLocal: () => T | null
  writeLocal: (data: T) => void
  fetchCloud: (userId: string) => Promise<{ data: Row | null; error: Error | null }>
  saveCloud: (userId: string, data: T) => Promise<{ data: Row | null; error: Error | null }>
  fromRow: (row: Row) => T | null
  hasContent: (data: T) => boolean
}

let unfinished: Promise<unknown> = Promise.resolve()

/** Waits for saves still on their way, so a page opened right after an edit reads the new version. */
export function whenSaved(): Promise<unknown> {
  return Promise.race([unfinished, new Promise((resolve) => setTimeout(resolve, 5000))])
}

// Firestore returns fields in its own order, so compare with sorted keys and without the save time
function fingerprint(value: unknown): string {
  return JSON.stringify(value, (key, v) => {
    if (key === 'updatedAt') return undefined
    if (v && typeof v === 'object' && !Array.isArray(v)) {
      return Object.fromEntries(Object.entries(v).sort(([a], [b]) => (a < b ? -1 : 1)))
    }
    return v
  })
}

const clock = (date: string | Date) =>
  new Date(date).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })

/**
 * Loads a resume or portfolio from the account and saves every edit back to it,
 * keeping a copy in this browser. Nothing is written to the account until its saved
 * copy has been read, so a failed load can never replace it with a blank page.
 */
export function useAccountDraft<T extends Draft, Row extends { updated_at: string }>(
  source: DraftSource<T, Row>,
  userId: string | undefined,
) {
  const [data, setData] = useState<T>(() => source.readLocal() ?? source.empty)
  const [row, setRow] = useState<Row | null>(null)
  const [isLoading, setIsLoading] = useState(Boolean(userId))
  const [loadFailed, setLoadFailed] = useState(false)
  const [conflict, setConflict] = useState<{ row: Row; localTime: string } | null>(null)
  const [saveState, setSaveState] = useState<SaveState>('saved_local')
  const [saveText, setSaveText] = useState('')

  const latest = useRef(data)
  const dirty = useRef(false)
  const cloudReady = useRef(false)
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined)
  const queue = useRef<Promise<unknown>>(Promise.resolve())

  const report = useCallback((state: SaveState, text: string) => {
    setSaveState(state)
    setSaveText(text)
  }, [])

  const show = useCallback((next: T) => {
    latest.current = next
    setData(next)
  }, [])

  /** Saves the newest edits now. Saves run one after another, so an old one never lands last. */
  const flush = useCallback((): Promise<boolean> => {
    clearTimeout(timer.current)
    if (dirty.current) source.writeLocal(latest.current)

    const run = queue.current.then(async () => {
      if (!dirty.current) return true
      if (!userId) {
        dirty.current = false
        report('saved_local', 'Saved in this browser')
        return true
      }
      if (!navigator.onLine) {
        report('offline', 'Offline. Saved in this browser')
        return false
      }
      if (!cloudReady.current) {
        report('error', 'Saved in this browser only')
        return false
      }
      dirty.current = false
      const { data: saved, error } = await source.saveCloud(userId, latest.current)
      if (error) {
        dirty.current = true
        console.warn('Saving to the account failed:', error)
        report('error', 'Could not save to your account')
        return false
      }
      if (saved) setRow(saved)
      if (!dirty.current) report('saved_cloud', `Saved at ${clock(new Date())}`)
      return true
    })
    queue.current = run.catch(() => undefined)
    unfinished = Promise.all([unfinished, queue.current])
    return run
  }, [source, userId, report])

  const change = useCallback(
    (next: T) => {
      show(next)
      dirty.current = true
      report('saving', 'Saving...')
      clearTimeout(timer.current)
      timer.current = setTimeout(flush, 1000)
    },
    [flush, report, show],
  )

  const load = useCallback(async () => {
    if (!userId) return
    await whenSaved()
    const { data: cloudRow, error } = await source.fetchCloud(userId)
    if (error) {
      console.warn('Loading from the account failed:', error)
      report('error', 'Could not reach your account')
      setLoadFailed(true)
      setIsLoading(false)
      return
    }

    setLoadFailed(false)
    const local = source.readLocal()
    const cloud = cloudRow ? source.fromRow(cloudRow) : null
    setRow(cloudRow)
    // A reload while someone is typing only refreshes the details around the draft
    if (cloudReady.current && dirty.current) return

    if (cloudRow && cloud) {
      const localIsNewer =
        local &&
        source.hasContent(local) &&
        fingerprint(local) !== fingerprint(cloud) &&
        new Date(local.updatedAt).getTime() > new Date(cloudRow.updated_at).getTime()

      if (localIsNewer) {
        // Edits that never reached the account. Let the person pick.
        show(local)
        setConflict({ row: cloudRow, localTime: local.updatedAt })
      } else {
        cloudReady.current = true
        dirty.current = false
        show(cloud)
        source.writeLocal(cloud)
        report('saved_cloud', `Saved at ${clock(cloudRow.updated_at)}`)
      }
    } else {
      cloudReady.current = true
      if (local && source.hasContent(local)) {
        show(local)
        dirty.current = true
        await flush()
      }
    }
    setIsLoading(false)
  }, [source, userId, flush, report, show])

  useEffect(() => {
    load()
  }, [load])

  /** For a button press: saves, or reads the account again if that failed before. */
  const saveNow = useCallback(async () => {
    if (!userId || cloudReady.current) {
      await flush()
      return
    }
    if (dirty.current) source.writeLocal(latest.current)
    report('saving', 'Connecting...')
    await load()
  }, [userId, source, flush, load, report])

  const resolveConflict = useCallback(
    async (keep: 'browser' | 'account') => {
      const cloud = conflict && source.fromRow(conflict.row)
      cloudReady.current = true
      if (keep === 'account' && cloud) {
        dirty.current = false
        show(cloud)
        source.writeLocal(cloud)
        report('saved_cloud', `Saved at ${clock(conflict.row.updated_at)}`)
      } else {
        dirty.current = true
        await flush()
      }
      setConflict(null)
    },
    [conflict, source, flush, report, show],
  )

  // Leaving the editor or closing the tab must not lose the last second of typing
  useEffect(() => {
    const save = () => {
      if (dirty.current) flush()
    }
    const online = () => (cloudReady.current ? save() : load())
    window.addEventListener('pagehide', save)
    window.addEventListener('online', online)
    return () => {
      window.removeEventListener('pagehide', save)
      window.removeEventListener('online', online)
      save()
    }
  }, [flush, load])

  return { data, row, change, prefill: show, flush, saveNow, reload: load, isLoading, loadFailed, conflict, resolveConflict, saveState, saveText }
}
