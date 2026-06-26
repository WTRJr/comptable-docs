import Sidebar from './Sidebar'

export default function Layout({ children }) {
  return (
    <div style={{ display: 'flex', minHeight: '100vh' }}>
      <Sidebar />
      <main style={{
        marginLeft: 72,
        marginTop: 64,
        flex: 1,
        minWidth: 0,
        padding: 24,
        background: '#f9fafb',
      }}>
        {children}
      </main>
    </div>
  )
}