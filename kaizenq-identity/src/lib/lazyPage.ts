import { lazy, type ComponentType } from 'react'

const RELOADED_KEY = 'prbuilder_reloaded_for_update'

/**
 * Loads a page's code when it is first opened. If the file is gone because a newer
 * version of the site was deployed, reloads once to pick up the new version.
 */
export function lazyPage<P extends object>(load: () => Promise<ComponentType<P>>) {
  return lazy(async () => {
    try {
      const page = await load()
      sessionStorage.removeItem(RELOADED_KEY)
      return { default: page }
    } catch (err) {
      if (sessionStorage.getItem(RELOADED_KEY)) throw err
      sessionStorage.setItem(RELOADED_KEY, '1')
      window.location.reload()
      return new Promise<never>(() => {})
    }
  })
}
