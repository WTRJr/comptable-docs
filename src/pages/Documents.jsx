import { useEffect, useState, useCallback } from 'react'
import { useNavigate } from 'react-router-dom'
import { supabase } from '../utils/supabase'
import { useAuth } from '../context/AuthContext'
import Layout from '../components/ui/Layout'
import Header from '../components/ui/Header'
import SearchBar from '../components/ui/SearchBar'
import DocumentCard from '../components/documents/DocumentCard'
import DocumentPreview from '../components/documents/DocumentPreview'

export default function Documents() {
  const { profile } = useAuth()
  const navigate = useNavigate()

  const [documents, setDocuments] = useState([])
  const [categories, setCategories] = useState([])
  const [loading, setLoading] = useState(true)
  const [bulkDownloading, setBulkDownloading] = useState(false)
  const [search, setSearch] = useState('')
  const [filterCategory, setFilterCategory] = useState('')
  const [filterYear, setFilterYear] = useState('')
  const [selectedIds, setSelectedIds] = useState([])
  const [activeDoc, setActiveDoc] = useState(null)
  const [deleteTarget, setDeleteTarget] = useState(null)

  const role = profile?.role

  const fetchDocuments = useCallback(async () => {
    setLoading(true)
    let query = supabase
      .from('documents')
      .select('*, categories(name)')
      .order('document_date', { ascending: false })

    if (filterCategory) query = query.eq('category_id', filterCategory)
    if (filterYear) query = query.eq('fiscal_year', parseInt(filterYear))
    if (search) query = query.or(
      `file_name.ilike.%${search}%,reference_number.ilike.%${search}%,supplier_or_client.ilike.%${search}%`
    )

    const { data } = await query
    setDocuments(data || [])
    setLoading(false)
  }, [search, filterCategory, filterYear])

  useEffect(() => { fetchDocuments() }, [fetchDocuments])

  useEffect(() => {
    supabase.from('categories').select('*').order('name')
      .then(({ data }) => setCategories(data || []))
  }, [])

  function toggleSelect(id) {
    setSelectedIds(prev => prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id])
  }

  function selectAll() {
    if (selectedIds.length === documents.length) setSelectedIds([])
    else setSelectedIds(documents.map(d => d.id))
  }

  async function handleBulkDownload() {
    if (bulkDownloading) return
    setBulkDownloading(true)
    const selected = documents.filter(d => selectedIds.includes(d.id))
    
    for (const doc of selected) {
      try {
        const { data } = await supabase.storage.from('documents').download(doc.file_path)
        if (data) {
          const url = URL.createObjectURL(data)
          const a = document.createElement('a')
          a.href = url; a.download = doc.file_name; a.click()
          URL.revokeObjectURL(url)
        }
      } catch (err) {
        console.error("Erreur de téléchargement:", err)
      }
    }
    setBulkDownloading(false)
  }

  async function handleExportCSV() {
    const rows = documents.map(d => ({
      'Fichier': d.file_name,
      'Type': d.categories?.name,
      'Date': d.document_date,
      'Montant': d.amount,
      'Fournisseur/Client': d.supplier_or_client,
      'Référence': d.reference_number,
      'Exercice': d.fiscal_year,
      'Journal': d.accounting_journal,
    }))
    const headers = Object.keys(rows[0] || {})
    const csv = [headers.join(';'), ...rows.map(r => headers.map(h => r[h] ?? '').join(';'))].join('\n')
    const blob = new Blob(['\uFEFF' + csv], { type: 'text/csv;charset=utf-8;' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url; a.download = 'documents.csv'; a.click()
    URL.revokeObjectURL(url)
  }

  async function confirmDelete(doc) {
    await supabase.storage.from('documents').remove([doc.file_path])
    await supabase.from('documents').delete().eq('id', doc.id)

    const { data: { user } } = await supabase.auth.getUser()
    await supabase.from('audit_logs').insert({ user_id: user.id, action: 'delete', document_id: doc.id })

    setDeleteTarget(null)
    setActiveDoc(null)
    fetchDocuments()
  }

  const filterSelect = {
    padding: '8px 14px', borderRadius: 8,
    border: '1px solid #e5e7eb', background: '#fff',
    fontSize: 13, color: '#374151', cursor: 'pointer',
  }

  const years = Array.from({ length: 6 }, (_, i) => new Date().getFullYear() - i)

  const headerActions = (
    <div style={{ display: 'flex', gap: 10 }}>
      <button onClick={handleExportCSV} style={{
        display: 'flex', alignItems: 'center', gap: 6,
        padding: '8px 16px', borderRadius: 8,
        border: '1px solid #e5e7eb', background: '#fff',
        fontSize: 13, fontWeight: 500, color: '#374151',
      }}>
        <svg width="15" height="15" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4"/>
        </svg>
        Exporter liste
      </button>

      {role !== 'consultant' && (
        <button onClick={() => navigate('/upload')} style={{
          display: 'flex', alignItems: 'center', gap: 6,
          padding: '8px 16px', borderRadius: 8,
          background: '#2563eb', color: '#fff',
          border: 'none', fontSize: 13, fontWeight: 600,
        }}>
          <svg width="15" height="15" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4"/>
          </svg>
          Ajouter
        </button>
      )}
    </div>
  )

  return (
    <>
      <Header title="Documents" actions={headerActions} />
      <Layout>
        {/* Filters bar */}
        <div style={{ display: 'flex', gap: 10, marginBottom: 20, flexWrap: 'wrap' }}>
          <SearchBar value={search} onChange={setSearch} placeholder="Rechercher un document..." />
          <select value={filterCategory} onChange={e => setFilterCategory(e.target.value)} style={filterSelect}>
            <option value="">Catégorie</option>
            {categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
          </select>
          <select value={filterYear} onChange={e => setFilterYear(e.target.value)} style={filterSelect}>
            <option value="">Exercice</option>
            {years.map(y => <option key={y} value={y}>{y}</option>)}
          </select>
        </div>

        {/* Count */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 }}>
          <span style={{ fontSize: 13, color: '#6b7280' }}>
            {loading ? 'Chargement...' : `${documents.length} document${documents.length !== 1 ? 's' : ''} trouvé${documents.length !== 1 ? 's' : ''}`}
          </span>
        </div>

        {/* Main layout frame */}
        <div style={{ display: 'flex', gap: 20, width: '100%' }}>
          {/* Document list */}
          <div style={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column', gap: 10, paddingBottom: 60 }}>
            {loading ? (
              <div style={{ textAlign: 'center', padding: 60, color: '#9ca3af' }}>Chargement...</div>
            ) : documents.length === 0 ? (
              <div style={{
                textAlign: 'center', padding: 60, color: '#9ca3af',
                border: '2px dashed #e5e7eb', borderRadius: 12, background: '#fff',
              }}>
                <p style={{ fontWeight: 600, marginBottom: 4 }}>Aucun document trouvé</p>
                <p style={{ fontSize: 13 }}>Modifiez vos filtres ou ajoutez un document.</p>
              </div>
            ) : (
              documents.map(doc => (
                <DocumentCard
                  key={doc.id}
                  doc={doc}
                  selected={selectedIds.includes(doc.id)}
                  onSelect={toggleSelect}
                  onClick={d => setActiveDoc(activeDoc?.id === d.id ? null : d)}
                  onDelete={setDeleteTarget}
                  role={role}
                />
              ))
            )}
          </div>

          {/* Preview Panel container within flex stream layout */}
          {activeDoc && (
            <div style={{ width: 420, flexShrink: 0 }}>
              <DocumentPreview
                doc={activeDoc}
                onClose={() => setActiveDoc(null)}
                onDelete={setDeleteTarget}
                role={role}
              />
            </div>
          )}
        </div>

        {/* Bottom bar for bulk actions */}
        {role !== 'consultant' && documents.length > 0 && (
          <div style={{
            position: 'fixed', bottom: 0, left: 72, right: 0,
            background: '#fff', borderTop: '1px solid #e5e7eb',
            padding: '12px 24px', display: 'flex', alignItems: 'center', gap: 16,
            zIndex: 70,
          }}>
            <button onClick={selectAll} style={{
              fontSize: 13, color: '#2563eb', background: 'none',
              border: 'none', fontWeight: 500, cursor: 'pointer',
            }}>
              {selectedIds.length === documents.length ? 'Tout désélectionner' : 'Sélectionner tout'}
            </button>

            {selectedIds.length > 0 && (
              <button onClick={handleBulkDownload} disabled={bulkDownloading} style={{
                display: 'flex', alignItems: 'center', gap: 6,
                padding: '8px 16px', borderRadius: 8,
                border: '1px solid #e5e7eb', background: '#fff',
                fontSize: 13, fontWeight: 500, color: '#374151',
                cursor: bulkDownloading ? 'not-allowed' : 'pointer',
                opacity: bulkDownloading ? 0.6 : 1
              }}>
                <svg width="14" height="14" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4"/>
                </svg>
                {bulkDownloading ? 'Téléchargement...' : `Télécharger sélection (${selectedIds.length})`}
              </button>
            )}
          </div>
        )}

        {/* Delete confirmation modal */}
        {deleteTarget && (
          <div style={{
            position: 'fixed', inset: 0, background: 'rgba(0,0,0,.4)',
            display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 200,
          }}>
            <div style={{
              background: '#fff', borderRadius: 16, padding: 28,
              width: 400, maxWidth: '90vw', boxShadow: '0 20px 60px rgba(0,0,0,.2)',
            }}>
              <h3 style={{ fontWeight: 700, marginBottom: 8 }}>Supprimer ce document ?</h3>
              <p style={{ color: '#6b7280', fontSize: 14, marginBottom: 24 }}>
                <strong>{deleteTarget.file_name}</strong> sera définitivement supprimé. Cette action est irréversible.
              </p>
              <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end' }}>
                <button onClick={() => setDeleteTarget(null)} style={{
                  padding: '9px 18px', borderRadius: 8,
                  border: '1px solid #e5e7eb', background: '#fff',
                  fontSize: 14, fontWeight: 500,
                }}>Annuler</button>
                <button onClick={() => confirmDelete(deleteTarget)} style={{
                  padding: '9px 18px', borderRadius: 8,
                  background: '#ef4444', color: '#fff',
                  border: 'none', fontSize: 14, fontWeight: 600,
                }}>Supprimer définitivement</button>
              </div>
            </div>
          </div>
        )}
      </Layout>
    </>
  )
}