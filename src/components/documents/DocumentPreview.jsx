import { useEffect, useState } from 'react'
import { supabase } from '../../utils/supabase'
import Badge from '../ui/Badge'

function formatAmount(amount) {
  if (!amount) return '—'
  return new Intl.NumberFormat('fr-FR').format(amount) + ' FCFA'
}

function formatDate(dateStr) {
  if (!dateStr) return '—'
  return new Date(dateStr).toLocaleDateString('fr-FR')
}

const MetaRow = ({ label, value }) => (
  <div style={{ display: 'flex', gap: 16, padding: '10px 0', borderBottom: '1px solid #f3f4f6' }}>
    <span style={{ width: 110, flexShrink: 0, fontSize: 13, color: '#6b7280', fontWeight: 500 }}>{label}</span>
    <span style={{ fontSize: 13, color: '#111827', fontWeight: 500 }}>{value || '—'}</span>
  </div>
)

export default function DocumentPreview({ doc, onClose, onDelete, role }) {
  const [fileUrl, setFileUrl] = useState(null)
  const [downloading, setDownloading] = useState(false)

  useEffect(() => {
    if (!doc) return
    // Get signed URL for preview
    supabase.storage.from('documents').createSignedUrl(doc.file_path, 3600)
      .then(({ data }) => { if (data) setFileUrl(data.signedUrl) })

    // Log view action
    supabase.from('audit_logs').insert({
      user_id: (supabase.auth.getUser()).id,
      action: 'view',
      document_id: doc.id,
    }).then(() => {})
  }, [doc])

  async function handleDownload() {
    setDownloading(true)
    const { data } = await supabase.storage.from('documents').download(doc.file_path)
    if (data) {
      const url = URL.createObjectURL(data)
      const a = document.createElement('a')
      a.href = url; a.download = doc.file_name; a.click()
      URL.revokeObjectURL(url)

      // Log download
      const { data: { user } } = await supabase.auth.getUser()
      await supabase.from('audit_logs').insert({ user_id: user.id, action: 'download', document_id: doc.id })
    }
    setDownloading(false)
  }

  if (!doc) return null

  const isConsultant = role === 'consultant'

  return (
    <div style={{
      position: 'fixed', right: 0, top: 64, bottom: 0,
      width: 420, background: '#fff',
      borderLeft: '1px solid #e5e7eb',
      display: 'flex', flexDirection: 'column',
      zIndex: 80, overflowY: 'auto',
    }}>
      {/* Header */}
      <div style={{
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        padding: '16px 20px', borderBottom: '1px solid #e5e7eb', flexShrink: 0,
      }}>
        <span style={{ fontWeight: 600, fontSize: 15, color: '#111827', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
          {doc.file_name}
        </span>
        <button onClick={onClose} style={{ border: 'none', background: 'none', color: '#9ca3af', padding: 4, borderRadius: 6 }}>
          <svg width="18" height="18" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12"/>
          </svg>
        </button>
      </div>

      {/* File Preview */}
      <div style={{ padding: 16, background: '#f9fafb', borderBottom: '1px solid #e5e7eb', flexShrink: 0 }}>
        {fileUrl ? (
          doc.file_type === 'pdf' ? (
            <iframe
              src={fileUrl}
              style={{ width: '100%', height: 280, border: 'none', borderRadius: 8, background: '#fff' }}
              title={doc.file_name}
            />
          ) : (
            <img src={fileUrl} alt={doc.file_name}
              style={{ width: '100%', maxHeight: 280, objectFit: 'contain', borderRadius: 8 }}
            />
          )
        ) : (
          <div style={{ height: 200, display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#9ca3af' }}>
            Chargement de l'aperçu...
          </div>
        )}
      </div>

      {/* Metadata */}
      <div style={{ padding: '4px 20px 20px', flex: 1 }}>
        <p style={{ fontSize: 11, fontWeight: 700, color: '#9ca3af', letterSpacing: '.08em', textTransform: 'uppercase', margin: '16px 0 4px' }}>
          Métadonnées
        </p>
        <MetaRow label="Type" value={doc.categories?.name} />
        <MetaRow label="Date" value={formatDate(doc.document_date)} />
        <MetaRow label="Montant" value={formatAmount(doc.amount)} />
        <MetaRow label="Fournisseur" value={doc.supplier_or_client} />
        <MetaRow label="Référence" value={doc.reference_number} />
        <MetaRow label="Exercice" value={doc.fiscal_year} />
        <MetaRow label="Journal" value={doc.accounting_journal} />
      </div>

      {/* Actions */}
      <div style={{ padding: 20, borderTop: '1px solid #e5e7eb', display: 'flex', gap: 10, flexShrink: 0 }}>
        {isConsultant ? (
          <div style={{
            flex: 1, padding: '12px', borderRadius: 10, background: '#f9fafb',
            border: '1px solid #e5e7eb', color: '#6b7280', fontSize: 13,
            display: 'flex', alignItems: 'center', gap: 8,
          }}>
            <svg width="16" height="16" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"/>
              <path strokeLinecap="round" strokeLinejoin="round" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"/>
            </svg>
            Accès en lecture seule. Aucune action disponible.
          </div>
        ) : (
          <>
            <button onClick={handleDownload} disabled={downloading} style={{
              flex: 1, padding: '12px', borderRadius: 10,
              background: '#2563eb', color: '#fff', border: 'none',
              fontWeight: 600, fontSize: 14, display: 'flex',
              alignItems: 'center', justifyContent: 'center', gap: 8,
            }}>
              <svg width="16" height="16" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4"/>
              </svg>
              {downloading ? 'Téléchargement...' : 'Télécharger'}
            </button>

            {role === 'admin' && (
              <button onClick={() => onDelete(doc)} style={{
                flex: 1, padding: '12px', borderRadius: 10,
                background: '#fef2f2', color: '#ef4444',
                border: '1px solid #fecaca', fontWeight: 600,
                fontSize: 14, display: 'flex',
                alignItems: 'center', justifyContent: 'center', gap: 8,
              }}>
                <svg width="16" height="16" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"/>
                </svg>
                Supprimer
              </button>
            )}
          </>
        )}
      </div>
    </div>
  )
}