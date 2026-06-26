import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { supabase } from '../utils/supabase'
import { useAuth } from '../context/AuthContext'
import Layout from '../components/ui/Layout'
import Header from '../components/ui/Header'

const JOURNALS = ['Achats (AC)', 'Ventes (VT)', 'Banque (BQ)', 'Caisse (CA)', 'Opérations diverses (OD)']

export default function Upload() {
  const { profile } = useAuth()
  const navigate = useNavigate()
  const [categories, setCategories] = useState([])
  const [files, setFiles] = useState([])
  const [form, setForm] = useState({
    category_id: '', document_date: '', amount: '',
    supplier_or_client: '', reference_number: '',
    accounting_journal: '', fiscal_year: new Date().getFullYear(),
  })
  const [uploading, setUploading] = useState(false)
  const [error, setError] = useState(null)
  const [success, setSuccess] = useState(false)

  useEffect(() => {
    supabase.from('categories').select('*').order('name')
      .then(({ data }) => setCategories(data || []))
  }, [])

  function handleFiles(e) {
    const selected = Array.from(e.target.files).filter(f =>
      ['application/pdf', 'image/jpeg', 'image/png'].includes(f.type)
    )
    setFiles(selected)
  }

  function handleDrop(e) {
    e.preventDefault()
    const dropped = Array.from(e.dataTransfer.files).filter(f =>
      ['application/pdf', 'image/jpeg', 'image/png'].includes(f.type)
    )
    setFiles(dropped)
  }

  async function handleSubmit(e) {
    e.preventDefault()
    if (files.length === 0) { setError('Veuillez sélectionner au moins un fichier.'); return }
    if (!form.category_id) { setError('Veuillez choisir une catégorie.'); return }
    if (!form.document_date) { setError('Veuillez renseigner la date.'); return }

    setUploading(true)
    setError(null)

    try {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) throw new Error('Utilisateur non authentifié.')

      const failedFiles = []

      for (const file of files) {
        try {
          const ext = file.name.split('.').pop()
          const path = `${user.id}/${Date.now()}_${file.name}`
          const fileType = ext === 'pdf' ? 'pdf' : ext === 'png' ? 'png' : 'jpg'

          const { error: storageError } = await supabase.storage
            .from('documents').upload(path, file)

          if (storageError) throw storageError

          const retentionDate = new Date(form.document_date)
          retentionDate.setFullYear(retentionDate.getFullYear() + 10)

          // Fallback to current year if parsed value is NaN
          const parsedYear = parseInt(form.fiscal_year)
          const finalYear = isNaN(parsedYear) ? new Date().getFullYear() : parsedYear

          const { data: doc, error: dbError } = await supabase.from('documents').insert({
            file_name: file.name,
            file_path: path,
            file_type: fileType,
            category_id: form.category_id,
            uploaded_by: user.id,
            fiscal_year: finalYear,
            document_date: form.document_date,
            amount: form.amount ? parseFloat(form.amount) : null,
            supplier_or_client: form.supplier_or_client || null,
            reference_number: form.reference_number || null,
            accounting_journal: form.accounting_journal || null,
            retention_until: retentionDate.toISOString().split('T')[0],
          }).select().single()

          if (dbError) throw dbError

          await supabase.from('audit_logs').insert({
            user_id: user.id, action: 'upload', document_id: doc.id,
          })
        } catch (fileErr) {
          console.error(`Erreur pour le fichier ${file.name}:`, fileErr)
          failedFiles.push(file.name)
        }
      }

      if (failedFiles.length > 0) {
        setError(`Certains fichiers n'ont pas pu être envoyés : ${failedFiles.join(', ')}`)
        setUploading(false)
      } else {
        setSuccess(true)
        setUploading(false)
        setTimeout(() => navigate('/documents'), 1500)
      }
    } catch (globalErr) {
      setError(globalErr.message || 'Une erreur est survenue.')
      setUploading(false)
    }
  }

  const inputStyle = {
    width: '100%', padding: '10px 12px',
    border: '1px solid #e5e7eb', borderRadius: 8,
    fontSize: 14, outline: 'none', background: '#fff',
  }

  const labelStyle = { fontSize: 13, fontWeight: 600, color: '#374151', marginBottom: 6, display: 'block' }

  return (
    <>
      <Header title="Ajouter un document" />
      <Layout>
        <div style={{ maxWidth: 640, margin: '0 auto' }}>
          {success ? (
            <div style={{
              background: '#f0fdf4', border: '1px solid #bbf7d0',
              borderRadius: 12, padding: 32, textAlign: 'center',
            }}>
              <div style={{ fontSize: 40, marginBottom: 12 }}>✓</div>
              <p style={{ fontWeight: 700, fontSize: 18, color: '#15803d' }}>Document ajouté avec succès</p>
              <p style={{ color: '#6b7280', marginTop: 4 }}>Redirection en cours...</p>
            </div>
          ) : (
            <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>

              {/* Drop zone */}
              <div
                onDrop={handleDrop}
                onDragOver={e => e.preventDefault()}
                style={{
                  border: '2px dashed #93c5fd', borderRadius: 12,
                  padding: 32, textAlign: 'center', background: '#eff6ff',
                  cursor: 'pointer',
                }}
                onClick={() => document.getElementById('file-input').click()}
              >
                <svg width="40" height="40" fill="none" viewBox="0 0 24 24" stroke="#3b82f6" strokeWidth={1.5} style={{ margin: '0 auto 12px' }}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12"/>
                </svg>
                <p style={{ fontWeight: 600, color: '#2563eb' }}>Glissez vos fichiers ici</p>
                <p style={{ fontSize: 13, color: '#6b7280', marginTop: 4 }}>ou cliquez pour parcourir — PDF, JPG, PNG</p>
                <input
                  id="file-input" type="file" multiple
                  accept=".pdf,.jpg,.jpeg,.png"
                  capture="environment"
                  onChange={handleFiles}
                  style={{ display: 'none' }}
                />
              </div>

              {files.length > 0 && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                  {files.map((f, i) => (
                    <div key={i} style={{
                      display: 'flex', alignItems: 'center', gap: 10,
                      padding: '10px 14px', background: '#f9fafb',
                      border: '1px solid #e5e7eb', borderRadius: 8,
                    }}>
                      <span style={{ fontSize: 13, flex: 1 }}>{f.name}</span>
                      <span style={{ fontSize: 12, color: '#9ca3af' }}>{(f.size / 1024).toFixed(0)} Ko</span>
                    </div>
                  ))}
                </div>
              )}

              {/* Form fields */}
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
                <div style={{ gridColumn: '1 / -1' }}>
                  <label style={labelStyle}>Catégorie *</label>
                  <select value={form.category_id} onChange={e => setForm(p => ({ ...p, category_id: e.target.value }))} style={inputStyle} required>
                    <option value="">Sélectionner une catégorie</option>
                    {categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                  </select>
                </div>

                <div>
                  <label style={labelStyle}>Date du document *</label>
                  <input type="date" value={form.document_date} onChange={e => setForm(p => ({ ...p, document_date: e.target.value }))} style={inputStyle} required />
                </div>

                <div>
                  <label style={labelStyle}>Exercice comptable</label>
                  <input type="number" value={form.fiscal_year} onChange={e => setForm(p => ({ ...p, fiscal_year: e.target.value }))} style={inputStyle} min="2000" max="2099" />
                </div>

                <div>
                  <label style={labelStyle}>Montant (FCFA)</label>
                  <input type="number" value={form.amount} onChange={e => setForm(p => ({ ...p, amount: e.target.value }))} style={inputStyle} placeholder="ex : 450000" />
                </div>

                <div>
                  <label style={labelStyle}>Numéro de référence</label>
                  <input type="text" value={form.reference_number} onChange={e => setForm(p => ({ ...p, reference_number: e.target.value }))} style={inputStyle} placeholder="ex : F-2025-031" />
                </div>

                <div style={{ gridColumn: '1 / -1' }}>
                  <label style={labelStyle}>Fournisseur / Client</label>
                  <input type="text" value={form.supplier_or_client} onChange={e => setForm(p => ({ ...p, supplier_or_client: e.target.value }))} style={inputStyle} placeholder="ex : Fournisseur XYZ" />
                </div>

                <div style={{ gridColumn: '1 / -1' }}>
                  <label style={labelStyle}>Journal comptable</label>
                  <select value={form.accounting_journal} onChange={e => setForm(p => ({ ...p, accounting_journal: e.target.value }))} style={inputStyle}>
                    <option value="">Sélectionner un journal</option>
                    {JOURNALS.map(j => <option key={j} value={j}>{j}</option>)}
                  </select>
                </div>
              </div>

              {error && (
                <div style={{ padding: '12px 16px', background: '#fef2f2', border: '1px solid #fecaca', borderRadius: 8, color: '#b91c1c', fontSize: 14 }}>
                  {error}
                </div>
              )}

              <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end' }}>
                <button type="button" onClick={() => navigate('/documents')} style={{
                  padding: '10px 20px', borderRadius: 8,
                  border: '1px solid #e5e7eb', background: '#fff',
                  fontSize: 14, fontWeight: 500,
                }}>Annuler</button>
                <button type="submit" disabled={uploading} style={{
                  padding: '10px 24px', borderRadius: 8,
                  background: '#2563eb', color: '#fff',
                  border: 'none', fontSize: 14, fontWeight: 600,
                }}>
                  {uploading ? 'Envoi en cours...' : `Envoyer ${files.length > 1 ? `(${files.length} fichiers)` : ''}`}
                </button>
              </div>
            </form>
          )}
        </div>
      </Layout>
    </>
  )
}