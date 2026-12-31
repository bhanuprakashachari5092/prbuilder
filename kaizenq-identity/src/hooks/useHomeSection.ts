import { useApp } from '../app/providers/AppContext.ts'

/** Scrolls to a landing-page section, going to the landing page first when needed. */
export function useHomeSection() {
  const { currentRoute, setCurrentRoute } = useApp()

  return (id: string) => {
    const scroll = () => document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' })
    if (currentRoute === 'home') {
      scroll()
      return
    }
    setCurrentRoute('home')
    // Wait for the landing page to be on screen before scrolling to its section
    setTimeout(scroll, 150)
  }
}

export default useHomeSection
