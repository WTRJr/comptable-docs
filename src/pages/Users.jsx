import { useEffect, useState } from 'react'
import { supabase, supabaseAdmin } from '../utils/supabase'
import { useAuth } from '../context/AuthContext'
import Layout from '../components/ui/Layout'
import Header from '../components/ui/Header'
import SearchBar from '../components/ui/SearchBar'
import Badge from '../components/ui/Badge'

const ROLES = ['admin', 'comptable', 'consultant']
const ROLE_LABELS = { admin: 'Administrateur', comptable: 'Comptable', consultant: 'Consultant' }

function Avatar({ name }) {
  const initials = name?.split(' ').map(w => w[0]).join('').slice(0, 2).toUpperCase() || '??'
  const colors = ['#dbeafe', '#dcfce7', '#f3e8ff', '#ffedd5', '#fef9c3']
  const textColors = ['#1d4ed8', '#15803d', '#7e22ce', '#c2410c', '#854d0e']
  const idx = name?.charCodeAt(0) % colors.length || 0
  return (
    <div style={{
      width: 42, height: 42, borderRadius: '50%', flexShrink: 0,
      background: colors[idx], color: textColors[idx],
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      fontWeight: 700, fontSize: 14,
    }}>{initials}</div>
  )
}

function UserForm({ user, onSave, onCancel }) {
  const [form, setForm] = useState({
    full_name: user?.full_name || '',
    email: user?.email || '',
    role: user?.role || 'comptable',
    password: '',
    is_active: user?.is_active ?? true,
  })
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState(null)

  // Inside function UserForm ({ user, onSave, onCancel }) ...
  async function handleSubmit(e) {
    e.preventDefault()
    setSaving(true)
    setError(null)

    if (!user) {
      // FIX: Use supabaseAdmin here to clear the Bearer token requirement error
      const { data, error: signUpError } = await supabaseAdmin.auth.admin.createUser({
        email: form.email,
        password: form.password,
        user_metadata: { full_name: form.full_name, role: form.role },
        email_confirm: true,
      })
      if (signUpError) { setError(signUpError.message); setSaving(false); return }
    } else {
      const { error: updateError } = await supabase
        .from('users')
        .update({ full_name: form.full_name, role: form.role, is_active: form.is_active })
        .eq('id', user.id)
      if (updateError) { setError(updateError.message); setSaving(false); return }
    }

    setSaving(false)
    onSave()
  }

  const inputStyle = {
    width: '100%', padding: '10px 12px',
    border: '1px solid #e5e7eb', borderRadius: 8,
    fontSize: 14, outline: 'none', background: '#fff',
  }
  const labelStyle = { fontSize: 13, fontWeight: 600, color: '#374151', marginBottom: 6, display: 'block' }

  return (
    <div style={{
      position: 'fixed', inset: 0, background: 'rgba(0,0,0,.4)',
      display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 200,
    }}>
      <div style={{
        background: '#fff', borderRadius: 16, padding: 28,
        width: 440, maxWidth: '90vw',
        boxShadow: '0 20px 60px rgba(0,0,0,.2)',
      }}>
        <h3 style={{ fontWeight: 700, fontSize: 18, marginBottom: 20 }}>
          {user ? 'Modifier l\'utilisateur' : 'Nouvel utilisateur'}
        </h3>

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <div>
            <label style={labelStyle}>Nom complet *</label>
            <input type="text" value={form.full_name}
              onChange={e => setForm(p => ({ ...p, full_name: e.target.value }))}
              style={inputStyle} required />
          </div>

          {!user && (
            <>
              <div>
                <label style={labelStyle}>Email *</label>
                <input type="email" value={form.email}
                  onChange={e => setForm(p => ({ ...p, email: e.target.value }))}
                  style={inputStyle} required />
              </div>
              <div>
                <label style={labelStyle}>Mot de passe temporaire *</label>
                <input type="password" value={form.password}
                  onChange={e => setForm(p => ({ ...p, password: e.target.value }))}
                  style={inputStyle} required minLength={8} />
              </div>
            </>
          )}

          <div>
            <label style={labelStyle}>Rôle *</label>
            <select value={form.role}
              onChange={e => setForm(p => ({ ...p, role: e.target.value }))}
              style={inputStyle}>
              {ROLES.map(r => <option key={r} value={r}>{ROLE_LABELS[r]}</option>)}
            </select>
          </div>

          {user && (
            <label style={{ display: 'flex', alignItems: 'center', gap: 10, cursor: 'pointer' }}>
              <input type="checkbox" checked={form.is_active}
                onChange={e => setForm(p => ({ ...p, is_active: e.target.checked }))}
                style={{ width: 16, height: 16, accentColor: '#2563eb' }} />
              <span style={{ fontSize: 14, fontWeight: 500 }}>Compte actif</span>
            </label>
          )}

          {error && (
            <div style={{ padding: '10px 14px', background: '#fef2f2', border: '1px solid #fecaca', borderRadius: 8, color: '#b91c1c', fontSize: 13 }}>
              {error}
            </div>
          )}

          <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end', marginTop: 4 }}>
            <button type="button" onClick={onCancel} style={{
              padding: '9px 18px', borderRadius: 8,
              border: '1px solid #e5e7eb', background: '#fff',
              fontSize: 14, fontWeight: 500,
            }}>Annuler</button>
            <button type="submit" disabled={saving} style={{
              padding: '9px 20px', borderRadius: 8,
              background: '#2563eb', color: '#fff',
              border: 'none', fontSize: 14, fontWeight: 600,
            }}>
              {saving ? 'Enregistrement...' : 'Enregistrer'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

function UserDetail({ user, onClose, onEdit, onDelete }) {
  if (!user) return null
  return (
    <div style={{
      position: 'fixed', right: 0, top: 64, bottom: 0,
      width: 420, background: '#fff',
      borderLeft: '1px solid #e5e7eb',
      display: 'flex', flexDirection: 'column',
      zIndex: 80, overflowY: 'auto',
    }}>
      <div style={{
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        padding: '16px 20px', borderBottom: '1px solid #e5e7eb',
      }}>
        <span style={{ fontWeight: 600, fontSize: 15 }}>Fiche utilisateur</span>
        <button onClick={onClose} style={{ border: 'none', background: 'none', color: '#9ca3af', padding: 4, borderRadius: 6 }}>
          <svg width="18" height="18" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12"/>
          </svg>
        </button>
      </div>

      <div style={{ padding: 24, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8, borderBottom: '1px solid #f3f4f6' }}>
        <Avatar name={user.full_name} />
        <p style={{ fontWeight: 700, fontSize: 18, marginTop: 4 }}>{user.full_name}</p>
        <Badge type="role" value={user.role} />
      </div>

      <div style={{ padding: '4px 20px 20px', flex: 1 }}>
        <p style={{ fontSize: 11, fontWeight: 700, color: '#9ca3af', letterSpacing: '.08em', textTransform: 'uppercase', margin: '16px 0 4px' }}>
          Informations
        </p>
        {[
          ['Email', user.email],
          ['Créé le', user.created_at ? new Date(user.created_at).toLocaleDateString('fr-FR') : '—'],
          ['Statut', user.is_active ? '● Actif' : '○ Inactif'],
          ['Dernière connexion', user.last_login_at ? new Date(user.last_login_at).toLocaleDateString('fr-FR') : '—'],
        ].map(([label, value]) => (
          <div key={label} style={{ display: 'flex', gap: 16, padding: '10px 0', borderBottom: '1px solid #f3f4f6' }}>
            <span style={{ width: 130, flexShrink: 0, fontSize: 13, color: '#6b7280', fontWeight: 500 }}>{label}</span>
            <span style={{ fontSize: 13, color: label === 'Statut' ? (user.is_active ? '#16a34a' : '#9ca3af') : '#111827', fontWeight: 500 }}>{value}</span>
          </div>
        ))}
      </div>

      <div style={{ padding: 20, borderTop: '1px solid #e5e7eb', display: 'flex', gap: 10 }}>
        <button onClick={() => onEdit(user)} style={{
          flex: 1, padding: 12, borderRadius: 10,
          background: '#2563eb', color: '#fff', border: 'none',
          fontWeight: 600, fontSize: 14, display: 'flex',
          alignItems: 'center', justifyContent: 'center', gap: 8,
        }}>
          <svg width="15" height="15" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"/>
          </svg>
          Modifier
        </button>
        <button onClick={() => onDelete(user)} style={{
          flex: 1, padding: 12, borderRadius: 10,
          background: '#fef2f2', color: '#ef4444',
          border: '1px solid #fecaca', fontWeight: 600,
          fontSize: 14, display: 'flex',
          alignItems: 'center', justifyContent: 'center', gap: 8,
        }}>
          <svg width="15" height="15" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"/>
          </svg>
          Supprimer
        </button>
      </div>
    </div>
  )
}

export default function Users() {
  const { profile } = useAuth()
  const [users, setUsers] = useState([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [filterRole, setFilterRole] = useState('')
  const [activeUser, setActiveUser] = useState(null)
  const [showForm, setShowForm] = useState(false)
  const [editTarget, setEditTarget] = useState(null)
  const [deleteTarget, setDeleteTarget] = useState(null)

  async function fetchUsers() {
    setLoading(true)
    let query = supabase.from('users').select('*').order('created_at', { ascending: false })
    if (filterRole) query = query.eq('role', filterRole)
    if (search) query = query.ilike('full_name', `%${search}%`)
    const { data } = await query
    setUsers(data || [])
    setLoading(false)
  }

  useEffect(() => { fetchUsers() }, [search, filterRole])

  // Inside export default function Users() ...
  async function handleDelete(user) {
    // FIX: Use supabaseAdmin here as well to cleanly delete profiles from auth storage
    await supabaseAdmin.auth.admin.deleteUser(user.id)

    const { data: { user: currentUser } } = await supabase.auth.getUser()
    await supabase.from('audit_logs').insert({
      user_id: currentUser.id, 
      action: 'user_deleted',
      metadata: { deleted_user: user.email },
    })
    setDeleteTarget(null)
    setActiveUser(null)
    fetchUsers()
  }

  const headerActions = (
    <button onClick={() => { setEditTarget(null); setShowForm(true) }} style={{
      display: 'flex', alignItems: 'center', gap: 6,
      padding: '8px 16px', borderRadius: 8,
      background: '#2563eb', color: '#fff',
      border: 'none', fontSize: 13, fontWeight: 600,
    }}>
      <svg width="15" height="15" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4"/>
      </svg>
      Nouvel utilisateur
    </button>
  )

  return (
    <>
      <Header title="Utilisateurs" actions={headerActions} />
      <Layout>
        <div style={{ display: 'flex', gap: 10, marginBottom: 20, flexWrap: 'wrap' }}>
          <SearchBar value={search} onChange={setSearch} placeholder="Rechercher un utilisateur..." />
          <select value={filterRole} onChange={e => setFilterRole(e.target.value)} style={{
            padding: '8px 14px', borderRadius: 8,
            border: '1px solid #e5e7eb', background: '#fff',
            fontSize: 13, color: '#374151',
          }}>
            <option value="">Rôle</option>
            {ROLES.map(r => <option key={r} value={r}>{ROLE_LABELS[r]}</option>)}
          </select>
        </div>

        <div style={{
          display: 'flex', gap: 20, alignItems: 'flex-start',
          marginRight: activeUser ? 440 : 0, transition: 'margin-right .2s',
        }}>
          <div style={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column', gap: 10 }}>
            {loading ? (
              <div style={{ textAlign: 'center', padding: 60, color: '#9ca3af' }}>Chargement...</div>
            ) : users.length === 0 ? (
              <div style={{ textAlign: 'center', padding: 60, color: '#9ca3af', border: '2px dashed #e5e7eb', borderRadius: 12, background: '#fff' }}>
                Aucun utilisateur trouvé.
              </div>
            ) : users.map(user => (
              <div key={user.id}
                onClick={() => setActiveUser(activeUser?.id === user.id ? null : user)}
                style={{
                  display: 'flex', alignItems: 'center', gap: 14,
                  padding: '14px 16px', background: '#fff',
                  border: activeUser?.id === user.id ? '2px solid #2563eb' : '1px solid #e5e7eb',
                  borderRadius: 12, cursor: 'pointer', transition: 'all .15s',
                }}
                onMouseEnter={e => { if (activeUser?.id !== user.id) e.currentTarget.style.borderColor = '#93c5fd' }}
                onMouseLeave={e => { if (activeUser?.id !== user.id) e.currentTarget.style.borderColor = '#e5e7eb' }}
              >
                <Avatar name={user.full_name} />
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                    <span style={{ fontWeight: 600, fontSize: 14 }}>{user.full_name}</span>
                    <Badge type="role" value={user.role} />
                    {!user.is_active && <span style={{ fontSize: 11, color: '#9ca3af', fontWeight: 500 }}>Inactif</span>}
                  </div>
                  <p style={{ fontSize: 12, color: '#6b7280', marginTop: 2 }}>
                    {user.email} · Créé le {new Date(user.created_at).toLocaleDateString('fr-FR')}
                  </p>
                </div>
                <div style={{ display: 'flex', gap: 8 }}>
                  <button onClick={e => { e.stopPropagation(); setEditTarget(user); setShowForm(true) }} style={{
                    display: 'flex', alignItems: 'center', gap: 5,
                    padding: '7px 12px', borderRadius: 8,
                    border: '1px solid #e5e7eb', background: '#fff',
                    fontSize: 12, fontWeight: 500, color: '#374151',
                  }}>
                    <svg width="13" height="13" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"/>
                    </svg>
                    Modifier
                  </button>
                  <button onClick={e => { e.stopPropagation(); setDeleteTarget(user) }} style={{
                    display: 'flex', alignItems: 'center', gap: 5,
                    padding: '7px 12px', borderRadius: 8,
                    border: '1px solid #fecaca', background: '#fef2f2',
                    fontSize: 12, fontWeight: 500, color: '#ef4444',
                  }}>
                    <svg width="13" height="13" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"/>
                    </svg>
                    Suppr.
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>

        <UserDetail
          user={activeUser}
          onClose={() => setActiveUser(null)}
          onEdit={u => { setEditTarget(u); setShowForm(true) }}
          onDelete={setDeleteTarget}
        />

        {showForm && (
          <UserForm
            user={editTarget}
            onSave={() => { setShowForm(false); setEditTarget(null); fetchUsers() }}
            onCancel={() => { setShowForm(false); setEditTarget(null) }}
          />
        )}

        {deleteTarget && (
          <div style={{
            position: 'fixed', inset: 0, background: 'rgba(0,0,0,.4)',
            display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 200,
          }}>
            <div style={{ background: '#fff', borderRadius: 16, padding: 28, width: 400, maxWidth: '90vw' }}>
              <h3 style={{ fontWeight: 700, marginBottom: 8 }}>Supprimer cet utilisateur ?</h3>
              <p style={{ color: '#6b7280', fontSize: 14, marginBottom: 24 }}>
                <strong>{deleteTarget.full_name}</strong> perdra définitivement l'accès. Cette action est irréversible.
              </p>
              <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end' }}>
                <button onClick={() => setDeleteTarget(null)} style={{ padding: '9px 18px', borderRadius: 8, border: '1px solid #e5e7eb', background: '#fff', fontSize: 14, fontWeight: 500 }}>Annuler</button>
                <button onClick={() => handleDelete(deleteTarget)} style={{ padding: '9px 18px', borderRadius: 8, background: '#ef4444', color: '#fff', border: 'none', fontSize: 14, fontWeight: 600 }}>Supprimer définitivement</button>
              </div>
            </div>
          </div>
        )}
      </Layout>
    </>
  )
}