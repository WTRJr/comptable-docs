import { NavLink } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'

const IconDocs = () => (
  <svg width="22" height="22" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"/>
  </svg>
)

const IconUsers = () => (
  <svg width="22" height="22" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z"/>
  </svg>
)

const IconHistory = () => (
  <svg width="22" height="22" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"/>
  </svg>
)

const navStyle = (isActive) => ({
  display: 'flex', flexDirection: 'column', alignItems: 'center',
  gap: 4, padding: '10px 0', borderRadius: 10, width: 52,
  color: isActive ? '#2563eb' : '#9ca3af',
  background: isActive ? '#eff6ff' : 'transparent',
  border: 'none', transition: 'all .15s', fontSize: 11, fontWeight: 500,
  textDecoration: 'none',
})

export default function Sidebar() {
  const { profile } = useAuth()

  return (
    <aside style={{
      position: 'fixed', left: 0, top: 0, bottom: 0,
      width: 72, background: '#fff',
      borderRight: '1px solid #e5e7eb',
      display: 'flex', flexDirection: 'column',
      alignItems: 'center', padding: '16px 0',
      zIndex: 100, gap: 4,
    }}>
      {/* Logo */}
      <div style={{
        width: 36, height: 36, borderRadius: 10,
        background: '#2563eb', display: 'flex',
        alignItems: 'center', justifyContent: 'center',
        color: '#fff', fontWeight: 700, fontSize: 14,
        marginBottom: 24, flexShrink: 0,
      }}>
        {profile?.full_name?.slice(0,2).toUpperCase() || 'CF'}
      </div>

      <NavLink to="/documents" style={({ isActive }) => navStyle(isActive)}>
        <IconDocs /><span>Documents</span>
      </NavLink>

      {profile?.role === 'admin' && (
        <>
          <NavLink to="/utilisateurs" style={({ isActive }) => navStyle(isActive)}>
            <IconUsers /><span>Utilisateurs</span>
          </NavLink>
          <NavLink to="/historique" style={({ isActive }) => navStyle(isActive)}>
            <IconHistory /><span>Historique</span>
          </NavLink>
        </>
      )}
    </aside>
  )
}