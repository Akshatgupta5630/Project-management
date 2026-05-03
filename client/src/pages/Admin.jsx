import { useState, useEffect } from 'react'
import api from '../services/api'

export default function Admin() {
  const [users, setUsers] = useState([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [updatingId, setUpdatingId] = useState(null)
  const [message, setMessage] = useState('')

  const fetchUsers = () => {
    setLoading(true)
    api.get('/users').then(r => setUsers(r.data)).catch(console.error).finally(() => setLoading(false))
  }

  useEffect(() => { fetchUsers() }, [])

  const handleRoleChange = async (userId, role) => {
    setUpdatingId(userId)
    try {
      await api.put(`/users/${userId}/role`, { role })
      setUsers(prev => prev.map(u => u._id === userId ? { ...u, role } : u))
      setMessage('Role updated successfully')
      setTimeout(() => setMessage(''), 2500)
    } catch (err) {
      setMessage(err.response?.data?.message || 'Failed to update role')
    } finally { setUpdatingId(null) }
  }

  const handleDelete = async (userId) => {
    if (!confirm('Permanently delete this user?')) return
    try {
      await api.delete(`/users/${userId}`)
      setUsers(prev => prev.filter(u => u._id !== userId))
    } catch (err) { alert(err.response?.data?.message || 'Failed to delete user') }
  }

  const filtered = users.filter(u =>
    u.name.toLowerCase().includes(search.toLowerCase()) ||
    u.email.toLowerCase().includes(search.toLowerCase())
  )

  return (
    <div className="fade-in">
      <div className="page-header">
        <div>
          <h1 className="page-title">🛡️ Admin Panel</h1>
          <p className="page-subtitle">Manage users and roles</p>
        </div>
        <div style={{ background: 'rgba(124,109,250,0.12)', border: '1px solid rgba(124,109,250,0.25)', borderRadius: 8, padding: '8px 14px', fontSize: 13, color: 'var(--accent-light)' }}>
          {users.length} user{users.length !== 1 ? 's' : ''} total
        </div>
      </div>

      {message && <div className="alert alert-success mb-4">{message}</div>}

      <div className="filters-bar">
        <div className="search-wrapper">
          <span className="search-icon">🔍</span>
          <input className="search-input" placeholder="Search users…" value={search} onChange={e => setSearch(e.target.value)} />
        </div>
      </div>

      <div className="card">
        {loading ? (
          <div className="loading-screen" style={{ height: 200 }}><div className="spinner" /></div>
        ) : (
          <div className="table-wrapper">
            <table>
              <thead>
                <tr>
                  <th>User</th>
                  <th>Email</th>
                  <th>Role</th>
                  <th>Joined</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map(u => (
                  <tr key={u._id}>
                    <td>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                        <div className="user-avatar">{u.name?.charAt(0).toUpperCase()}</div>
                        <span style={{ fontWeight: 600 }}>{u.name}</span>
                      </div>
                    </td>
                    <td style={{ color: 'var(--text-secondary)' }}>{u.email}</td>
                    <td>
                      <span className={`badge ${u.role === 'ADMIN' ? 'badge-admin' : 'badge-member'}`}>
                        {u.role}
                      </span>
                    </td>
                    <td style={{ color: 'var(--text-muted)', fontSize: 13 }}>
                      {new Date(u.createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                    </td>
                    <td>
                      <div style={{ display: 'flex', gap: 8 }}>
                        <button
                          className="btn btn-sm btn-secondary"
                          disabled={updatingId === u._id}
                          onClick={() => handleRoleChange(u._id, u.role === 'ADMIN' ? 'MEMBER' : 'ADMIN')}
                        >
                          {updatingId === u._id ? '…' : u.role === 'ADMIN' ? '↓ Demote' : '↑ Promote'}
                        </button>
                        <button className="btn btn-sm btn-danger" onClick={() => handleDelete(u._id)}>
                          🗑️
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {filtered.length === 0 && (
              <div className="empty-state" style={{ padding: 40 }}>
                <p className="empty-state-title">No users found</p>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  )
}
