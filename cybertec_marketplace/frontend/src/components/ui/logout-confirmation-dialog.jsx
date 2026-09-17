import { useEffect } from 'react'
import { ShieldQuestion } from 'lucide-react'

export default function LogoutConfirmationDialog({ open, onCancel, onConfirm }) {
  useEffect(() => {
    if (!open) return undefined

    const handleKeyDown = (event) => {
      if (event.key === 'Escape') onCancel()
    }

    document.addEventListener('keydown', handleKeyDown)
    return () => document.removeEventListener('keydown', handleKeyDown)
  }, [open, onCancel])

  if (!open) return null

  return (
    <div className="logout-dialog-overlay" role="presentation" onMouseDown={(event) => event.target === event.currentTarget && onCancel()}>
      <section className="logout-dialog" role="alertdialog" aria-modal="true" aria-labelledby="logout-dialog-title" aria-describedby="logout-dialog-description">
        <div className="logout-dialog-icon" aria-hidden="true">
          <ShieldQuestion size={25} strokeWidth={1.8} />
        </div>
        <h2 id="logout-dialog-title">Tem certeza?</h2>
        <p id="logout-dialog-description">Você poderá entrar novamente na sua conta quando quiser.</p>
        <div className="logout-dialog-actions">
          <button type="button" className="logout-dialog-cancel" onClick={onCancel}>Não</button>
          <button type="button" className="logout-dialog-confirm" onClick={onConfirm}>Sim, sair</button>
        </div>
      </section>
    </div>
  )
}