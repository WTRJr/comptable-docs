import { useState } from 'react'
import { supabase } from '../utils/supabase'

export default function ResetPassword() {
  const [email, setEmail] = useState('')
  const [message, setMessage] = useState(null)
  const [loading, setLoading] = useState(false)

  async function handleReset(e) {
    e.preventDefault()
    setLoading(true)
    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: window.location.origin + '/update-password'
    })
    if (error) setMessage('Une erreur est survenue. Veuillez réessayer.')
    else setMessage('Un email de réinitialisation a été envoyé.')
    setLoading(false)
  }

  return (
    <div style={{ maxWidth: 400, margin: '100px auto', padding: 24 }}>
      <h1>Mot de passe oublié</h1>
      <form onSubmit={handleReset}>
        <div>
          <label>Email</label>
          <input
            type="email"
            value={email}
            onChange={e => setEmail(e.target.value)}
            required
          />
        </div>
        {message && <p>{message}</p>}
        <button type="submit" disabled={loading}>
          {loading ? 'Envoi...' : 'Envoyer'}
        </button>
        <a href="/login">Retour à la connexion</a>
      </form>
    </div>
  )
}