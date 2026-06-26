import { useEffect, useState, useCallback } from 'react'
import { supabase } from '../utils/supabase'
import Layout from '../components/ui/Layout'
import Header from '../components/ui/Header'
import SearchBar from '../components/ui/SearchBar'
import Badge from '../components/ui/Badge'

const ACTION_DOTS = {
  upload: '#22c55e', delete: '#ef4444', download: '#3b82f6',
  update: '#f59e0b', view: '#9ca3af', login: '#a855f7',
  logout: '#9ca3af', user_created: '#22c55e',
  user_modified: '#f59e0b', user_deleted: '#ef4444',
}

const ACTION_LABELS = {
  upload: 'Ajout', delete: 'Suppression', download: 'Téléchargement',
  update: 'Modification', view: 'Consultation', login: 'Connexion',
  logout: 'Déconnexion', user_created: 'Utilisateur créé',
  user_modified: 'Utilisateur modifié', user_deleted: 'Utilisateur supprimé',
}

const ALL_ACTIONS = Object.keys(ACTION_LABELS)

function LogDetail({ log, onClose }) {
  if (!log) return null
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
        padding: '16px 20px', borderBottom: '1px solid #e5e7eb', flexShrink: 0,
      }}>
        <span style={{ fontWeight: 600, fontSize: 15 }}>Détail de l'action</span>
        <button onClick={onClose} style={{ border: 'none', background: 'none', color: '#9ca3af', padding: 4, borderRadius: 6 }}>
          <svg width="18" height="18" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12"/>
          </svg>
        </button>
      </div>

      <div style={{ padding: '20px 20px 0' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 4 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <div style={{ width: 10, height: 10, borderRadius: '50%', background: ACTION_DOTS[log.action] || '#9ca3af' }} />
            <span style={{ fontWeight: 700, fontSize: 18 }}>{ACTION_LABELS[log.action] || log.action}</span>
          </div>
          <Badge type="action" value={log.action} />
        </div>
        <p style={{ fontSize: 13, color: '#6b7280', marginLeft: 20 }}>
          {new Date(log.created_at).toLocaleDateString('fr-FR')} à {new Date(log.created_at).toLocaleTimeString('fr-FR')}
        </p>
      </div>

      <div style={{ padding: '4px 20px 20px', flex: 1 }}>
        <p style={{ fontSize: 11, fontWeight: 700, color: '#9ca3af', letterSpacing: '.08em', textTransform: 'uppercase', margin: '20px 0 4px' }}>
          Informations
        </p>
        {[
          ['Action', ACTION_LABELS[log.action] || log.action],
          ['Fichier', log.documents?.file_name || '—'],
          ['Par', log.users?.full_name || '—'],
          ['Rôle', log.users?.role],
          ['Date', new Date(log.created_at).toLocaleDateString('fr-FR')],
          ['Heure', new Date(log.created_at).toLocaleTimeString('fr-FR')],
          ['Adresse IP', log.ip_address || '—'],
        ].map(([label, value]) => (
          <div key={label} style={{ display: 'flex', gap: 16, padding: '10px 0', borderBottom: '1px solid #f3f4f6' }}>
            <span style={{ width: 100, flexShrink: 0, fontSize: 13, color: '#6b7280', fontWeight: 500 }}>{label}</span>
            <span style={{ fontSize: 13, color: '#111827', fontWeight: 500 }}>
              {label === 'Rôle' && value
                ? <Badge type="role" value={value} />
                : value || '—'}
            </span>
          </div>
        ))}

        {log.metadata && Object.keys(log.metadata).length > 0 && (
          <>
            <p style={{ fontSize: 11, fontWeight: 700, color: '#9ca3af', letterSpacing: '.08em', textTransform: 'uppercase', margin: '20px 0 4px' }}>
              Données supplémentaires
            </p>
            <pre style={{
              fontSize: 12, background: '#f9fafb', border: '1px solid #e5e7eb',
              borderRadius: 8, padding: 12, overflowX: 'auto', color: '#374151',
            }}>
              {JSON.stringify(log.metadata, null, 2)}
            </pre>
          </>
        )}
      </div>

      {log.documents && (
        <div style={{ padding: 20, borderTop: '1px solid #e5e7eb', flexShrink: 0 }}>
          <button
            onClick={() => window.location.href = '/documents'}
            style={{
              width: '100%', padding: 12, borderRadius: 10,
              background: '#2563eb', color: '#fff', border: 'none',
              fontWeight: 600, fontSize: 14, display: 'flex',
              alignItems: 'center', justifyContent: 'center', gap: 8,
            }}>
            <svg width="16" height="16" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"/>
              <path strokeLinecap="round" strokeLinejoin="round" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"/>
            </svg>
            Voir le document
          </button>
        </div>
      )}
    </div>
  )
}

export default function Historique() {
  const [logs, setLogs] = useState([])
  const [users, setUsers] = useState([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [filterUser, setFilterUser] = useState('')
  const [filterAction, setFilterAction] = useState('')
  const [filterFrom, setFilterFrom] = useState('')
  const [filterTo, setFilterTo] = useState('')
  const [activeLog, setActiveLog] = useState(null)

  useEffect(() => {
    supabase.from('users').select('id, full_name').order('full_name')
      .then(({ data }) => setUsers(data || []))
  }, [])

  const fetchLogs = useCallback(async () => {
    setLoading(true)
    let query = supabase
      .from('audit_logs')
      .select('*, users(full_name, role), documents(file_name)')
      .order('created_at', { ascending: false })
      .limit(200)

    if (filterUser) query = query.eq('user_id', filterUser)
    if (filterAction) query = query.eq('action', filterAction)
    if (filterFrom) query = query.gte('created_at', filterFrom)
    if (filterTo) query = query.lte('created_at', filterTo + 'T23:59:59')
    if (search) query = query.ilike('action', `%${search}%`)

    const { data } = await query
    setLogs(data || [])
    setLoading(false)
  }, [search, filterUser, filterAction, filterFrom, filterTo])

  useEffect(() => { fetchLogs() }, [fetchLogs])

  function exportCSV() {
    const rows = logs.map(l => ({
      'Date': new Date(l.created_at).toLocaleDateString('fr-FR'),
      'Heure': new Date(l.created_at).toLocaleTimeString('fr-FR'),
      'Action': ACTION_LABELS[l.action] || l.action,
      'Utilisateur': l.users?.full_name || '—',
      'Rôle': l.users?.role || '—',
      'Document': l.documents?.file_name || '—',
      'Adresse IP': l.ip_address || '—',
    }))
    const headers = Object.keys(rows[0] || {})
    const csv = [headers.join(';'), ...rows.map(r => headers.map(h => r[h] ?? '').join(';'))].join('\n')
    const blob = new Blob(['\uFEFF' + csv], { type: 'text/csv;charset=utf-8;' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a'); a.href = url; a.download = 'historique.csv'; a.click()
    URL.revokeObjectURL(url)
  }

  const selectStyle = {
    padding: '8px 14px', borderRadius: 8,
    border: '1px solid #e5e7eb', background: '#fff',
    fontSize: 13, color: '#374151',
  }

  const headerActions = (
    <button onClick={exportCSV} style={{
      display: 'flex', alignItems: 'center', gap: 6,
      padding: '8px 16px', borderRadius: 8,
      border: '1px solid #e5e7eb', background: '#fff',
      fontSize: 13, fontWeight: 500, color: '#374151',
    }}>
      <svg width="15" height="15" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4"/>
      </svg>
      Exporter CSV
    </button>
  )

  return (
    <>
      <Header title="Historique des actions" actions={headerActions} />
      <Layout>
        {/* Filters */}
        <div style={{ display: 'flex', gap: 10, marginBottom: 20, flexWrap: 'wrap' }}>
          <SearchBar value={search} onChange={setSearch} placeholder="Rechercher..." />
          <select value={filterUser} onChange={e => setFilterUser(e.target.value)} style={selectStyle}>
            <option value="">Utilisateur</option>
            {users.map(u => <option key={u.id} value={u.id}>{u.full_name}</option>)}
          </select>
          <select value={filterAction} onChange={e => setFilterAction(e.target.value)} style={selectStyle}>
            <option value="">Action</option>
            {ALL_ACTIONS.map(a => <option key={a} value={a}>{ACTION_LABELS[a]}</option>)}
          </select>
          <input type="date" value={filterFrom} onChange={e => setFilterFrom(e.target.value)}
            style={{ ...selectStyle, color: filterFrom ? '#111827' : '#9ca3af' }} />
          <input type="date" value={filterTo} onChange={e => setFilterTo(e.target.value)}
            style={{ ...selectStyle, color: filterTo ? '#111827' : '#9ca3af' }} />
        </div>

        <div style={{ fontSize: 13, color: '#6b7280', marginBottom: 12 }}>
          {loading ? 'Chargement...' : `${logs.length} action${logs.length !== 1 ? 's' : ''}`}
        </div>

        <div style={{
          display: 'flex', gap: 20,
          marginRight: activeLog ? 440 : 0, transition: 'margin-right .2s',
        }}>
          <div style={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column', gap: 10 }}>
            {loading ? (
              <div style={{ textAlign: 'center', padding: 60, color: '#9ca3af' }}>Chargement...</div>
            ) : logs.length === 0 ? (
              <div style={{ textAlign: 'center', padding: 60, color: '#9ca3af', border: '2px dashed #e5e7eb', borderRadius: 12, background: '#fff' }}>
                Aucune action trouvée.
              </div>
            ) : logs.map(log => (
              <div key={log.id}
                onClick={() => setActiveLog(activeLog?.id === log.id ? null : log)}
                style={{
                  display: 'flex', alignItems: 'center', gap: 14,
                  padding: '14px 16px', background: '#fff',
                  border: activeLog?.id === log.id ? '2px solid #2563eb' : '1px solid #e5e7eb',
                  borderRadius: 12, cursor: 'pointer', transition: 'all .15s',
                }}
                onMouseEnter={e => { if (activeLog?.id !== log.id) e.currentTarget.style.borderColor = '#93c5fd' }}
                onMouseLeave={e => { if (activeLog?.id !== log.id) e.currentTarget.style.borderColor = '#e5e7eb' }}
              >
                <div style={{
                  width: 10, height: 10, borderRadius: '50%', flexShrink: 0,
                  background: ACTION_DOTS[log.action] || '#9ca3af',
                }} />
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                    <span style={{ fontWeight: 600, fontSize: 14 }}>{ACTION_LABELS[log.action] || log.action}</span>
                    <Badge type="action" value={log.action} />
                    <span style={{ fontSize: 13, color: '#6b7280' }}>
                      {log.users?.full_name || '—'} · {new Date(log.created_at).toLocaleDateString('fr-FR')} à {new Date(log.created_at).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })}
                    </span>
                  </div>
                  {log.documents?.file_name && (
                    <p style={{ fontSize: 12, color: '#9ca3af', marginTop: 2 }}>{log.documents.file_name}</p>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>

        <LogDetail log={activeLog} onClose={() => setActiveLog(null)} />
      </Layout>
    </>
  )
}