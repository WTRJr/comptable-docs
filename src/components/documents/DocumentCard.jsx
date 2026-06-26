import Badge from '../ui/Badge'

const ICONS = {
  'Factures d\'achat':           { bg: '#dbeafe', color: '#2563eb', path: 'M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z' },
  'Factures de vente':           { bg: '#dcfce7', color: '#16a34a', path: 'M9 14l6-6m-5.5.5h.01m4.99 5h.01M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16l3.5-2 3.5 2 3.5-2 3.5 2z' },
  'Bons de commande':            { bg: '#ffedd5', color: '#ea580c', path: 'M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-3 7h3m-3 4h3m-6-4h.01M9 16h.01' },
  'Reçus / pièces de caisse':   { bg: '#fef9c3', color: '#ca8a04', path: 'M17 9V7a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2m2 4h10a2 2 0 002-2v-6a2 2 0 00-2-2H9a2 2 0 00-2 2v6a2 2 0 002 2zm7-5a2 2 0 11-4 0 2 2 0 014 0z' },
  'Relevés bancaires':           { bg: '#f3e8ff', color: '#9333ea', path: 'M3 6l3 1m0 0l-3 9a5.002 5.002 0 006.001 0M6 7l3 9M6 7l6-2m6 2l3-1m-3 1l-3 9a5.002 5.002 0 006.001 0M18 7l3 9m-3-9l-6-2m0-2v2m0 16V5m0 16H9m3 0h3' },
  'Autres pièces justificatives':{ bg: '#f1f5f9', color: '#64748b', path: 'M7 21h10a2 2 0 002-2V9.414a1 1 0 00-.293-.707l-5.414-5.414A1 1 0 0012.586 3H7a2 2 0 00-2 2v14a2 2 0 002 2z' },
}

function DocIcon({ categoryName }) {
  const icon = ICONS[categoryName] || ICONS['Autres pièces justificatives']
  return (
    <div style={{
      width: 40, height: 40, borderRadius: 10,
      background: icon.bg, display: 'flex',
      alignItems: 'center', justifyContent: 'center', flexShrink: 0,
    }}>
      <svg width="20" height="20" fill="none" viewBox="0 0 24 24"
        stroke={icon.color} strokeWidth={1.8}>
        <path strokeLinecap="round" strokeLinejoin="round" d={icon.path}/>
      </svg>
    </div>
  )
}

function formatAmount(amount) {
  if (!amount) return '—'
  return new Intl.NumberFormat('fr-FR').format(amount) + ' FCFA'
}

function formatDate(dateStr) {
  if (!dateStr) return '—'
  return new Date(dateStr).toLocaleDateString('fr-FR')
}

export default function DocumentCard({ doc, selected, onSelect, onClick, onDelete, role }) {
  return (
    <div
      onClick={() => onClick(doc)}
      style={{
        display: 'flex', alignItems: 'center', gap: 14,
        padding: '14px 16px', background: '#fff',
        border: selected ? '2px solid #2563eb' : '1px solid #e5e7eb',
        borderRadius: 12, cursor: 'pointer',
        transition: 'all .15s',
        boxShadow: selected ? '0 0 0 3px #dbeafe' : '0 1px 2px rgba(0,0,0,.04)',
      }}
      onMouseEnter={e => { if (!selected) e.currentTarget.style.borderColor = '#93c5fd' }}
      onMouseLeave={e => { if (!selected) e.currentTarget.style.borderColor = '#e5e7eb' }}
    >
      {/* Checkbox — hidden for consultant */}
      {role !== 'consultant' && (
        <input
          type="checkbox"
          checked={selected}
          onChange={e => { e.stopPropagation(); onSelect(doc.id) }}
          onClick={e => e.stopPropagation()}
          style={{ width: 16, height: 16, flexShrink: 0, accentColor: '#2563eb' }}
        />
      )}

      <DocIcon categoryName={doc.categories?.name} />

      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
          <span style={{ fontWeight: 600, fontSize: 14, color: '#111827' }}>
            {doc.file_name}
          </span>
          <Badge type="category" value={doc.categories?.name} />
        </div>
        <div style={{ marginTop: 3, fontSize: 12, color: '#6b7280', display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          <span>{formatDate(doc.document_date)}</span>
          {doc.amount && <><span>·</span><span style={{ fontWeight: 600, color: '#374151' }}>{formatAmount(doc.amount)}</span></>}
          {doc.reference_number && <><span>·</span><span>Réf : {doc.reference_number}</span></>}
        </div>
      </div>

      {/* Delete — admin only */}
      {role === 'admin' && (
        <button
          onClick={e => { e.stopPropagation(); onDelete(doc) }}
          style={{
            padding: 7, borderRadius: 8, border: 'none',
            background: 'transparent', color: '#d1d5db',
            display: 'flex', alignItems: 'center',
          }}
          onMouseEnter={e => e.currentTarget.style.color = '#ef4444'}
          onMouseLeave={e => e.currentTarget.style.color = '#d1d5db'}
          title="Supprimer"
        >
          <svg width="16" height="16" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"/>
          </svg>
        </button>
      )}
    </div>
  )
}