import { useApp } from '../app/providers/AppContext.ts'
import { useAuth } from '../app/providers/AuthContext.tsx'

/** Opens a builder, asking signed-out visitors to create an account first. */
export function useOpenBuilder() {
  const { setCurrentRoute, setIsAuthOpen, setAuthMode, setTargetRouteAfterAuth } = useApp()
  const { user } = useAuth()

  return (target: 'resume' | 'portfolio') => {
    if (user) {
      setCurrentRoute(target)
      return
    }
    setTargetRouteAfterAuth(target)
    setAuthMode('signup')
    setIsAuthOpen(true)
  }
}

export default useOpenBuilder
