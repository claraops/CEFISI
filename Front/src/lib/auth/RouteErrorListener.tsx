import { useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { FORBIDDEN_EVENT, SERVER_ERROR_EVENT } from '@/lib/api'

/** Redirige vers Accès refusé ou Erreur serveur quand l'API répond 403 (lecture) ou 5xx. */
export function RouteErrorListener() {
  const navigate = useNavigate()

  useEffect(() => {
    const onForbidden = () => navigate('/403', { replace: true })
    const onServerError = () => navigate('/500', { replace: true })
    window.addEventListener(FORBIDDEN_EVENT, onForbidden)
    window.addEventListener(SERVER_ERROR_EVENT, onServerError)
    return () => {
      window.removeEventListener(FORBIDDEN_EVENT, onForbidden)
      window.removeEventListener(SERVER_ERROR_EVENT, onServerError)
    }
  }, [navigate])

  return null
}
