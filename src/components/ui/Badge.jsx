const COLORS = {
  'Factures d\'achat':          { bg: '#dbeafe', color: '#1d4ed8' },
  'Factures de vente':          { bg: '#dcfce7', color: '#15803d' },
  'Bons de commande':           { bg: '#ffedd5', color: '#c2410c' },
  'Reçus / pièces de caisse':  { bg: '#fef9c3', color: '#854d0e' },
  'Relevés bancaires':          { bg: '#f3e8ff', color: '#7e22ce' },
  'Autres pièces justificatives':{ bg: '#f1f5f9', color: '#475569' },
}

const ACTION_COLORS = {
  upload:       { bg: '#dcfce7', color: '#15803d' },
  delete:       { bg: '#fee2e2', color: '#b91c1c' },
  download:     { bg: '#dbeafe', color: '#1d4ed8' },
  update:       { bg: '#fef9c3', color: '#854d0e' },
  view:         { bg: '#f1f5f9', color: '#475569' },
  login:        { bg: '#f3e8ff', color: '#7e22ce' },
  logout:       { bg: '#f1f5f9', color: '#475569' },
  user_created: { bg: '#dcfce7', color: '#15803d' },
  user_modified:{ bg: '#fef9c3', color: '#854d0e' },
  user_deleted: { bg: '#fee2e2', color: '#b91c1c' },
}

const ROLE_COLORS = {
  admin:      { bg: '#dbeafe', color: '#1d4ed8' },
  comptable:  { bg: '#dcfce7', color: '#15803d' },
  consultant: { bg: '#f3e8ff', color: '#7e22ce' },
}

const ACTION_LABELS = {
  upload: 'Ajout', delete: 'Suppression', download: 'Téléchargement',
  update: 'Modification', view: 'Consultation', login: 'Connexion',
  logout: 'Déconnexion', user_created: 'Utilisateur créé',
  user_modified: 'Utilisateur modifié', user_deleted: 'Utilisateur supprimé',
}

const ROLE_LABELS = {
  admin: 'Administrateur', comptable: 'Comptable', consultant: 'Consultant',
}

export default function Badge({ type = 'category', value }) {
  let style = {}
  let label = value

  if (type === 'category') {
    style = COLORS[value] || { bg: '#f1f5f9', color: '#475569' }
  } else if (type === 'action') {
    style = ACTION_COLORS[value] || { bg: '#f1f5f9', color: '#475569' }
    label = ACTION_LABELS[value] || value
  } else if (type === 'role') {
    style = ROLE_COLORS[value] || { bg: '#f1f5f9', color: '#475569' }
    label = ROLE_LABELS[value] || value
  }

  return (
    <span style={{
      display: 'inline-flex', alignItems: 'center',
      padding: '2px 10px', borderRadius: 99,
      fontSize: 12, fontWeight: 600,
      background: style.bg, color: style.color,
      whiteSpace: 'nowrap',
    }}>
      {label}
    </span>
  )
}