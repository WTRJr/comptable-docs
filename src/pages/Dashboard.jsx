import { useAuth } from '../context/AuthContext'
import { supabase } from '../utils/supabase'
import { useNavigate } from 'react-router-dom'

export default function Dashboard() {
  const { profile } = useAuth()
  const navigate = useNavigate()

  async function handleLogout() {
    await supabase.auth.signOut()
    navigate('/login')
  }

  return (
    <div>
      <h1>Tableau de bord</h1>
      <p>Bienvenue, {profile?.full_name}</p>
      <p>Rôle : {profile?.role}</p>
      <button onClick={handleLogout}>Se déconnecter</button>
    </div>
  )
}