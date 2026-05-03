import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../contexts/AuthContext'
import api from '../services/api'
import StatsCard from '../components/StatsCard'
import TaskCard from '../components/TaskCard'

export default function Dashboard() {
  const { user, isAdmin } = useAuth()
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    api.get('/dashboard')
      .then(r => setData(r.data))
      .catch(console.error)
      .finally(() => setLoading(false))
  }, [])

  const handleStatusChange = async (taskId, status) => {
    await api.put(`/tasks/${taskId}`, { status })
    const r = await api.get('/dashboard')
    setData(r.data)
  }

  if (loading) return <div className="loading-screen"><div className="spinner" /></div>

  const s = data?.stats || {}

  return (
    <div className="fade-in">
      <div className="page-header">
        <div>
          <h1 className="page-title">Good day, {user?.name?.split(' ')[0]} 👋</h1>
          <p className="page-subtitle">Here's what's happening with your projects</p>
        </div>
        <Link to="/projects" className="btn btn-primary">+ New Project</Link>
      </div>

      <div className="stats-grid">
        <StatsCard icon="📁" value={s.totalProjects ?? 0} label="Total Projects" color="#7c6dfa" />
        <StatsCard icon="✓" value={s.doneTasks ?? 0} label="Completed Tasks" color="#10b981" />
        <StatsCard icon="⚡" value={s.inProgressTasks ?? 0} label="In Progress" color="#22d3ee" />
        <StatsCard icon="📋" value={s.todoTasks ?? 0} label="To Do" color="#a0a0b8" />
        <StatsCard icon="⚠️" value={s.overdueTasks ?? 0} label="Overdue" color="#ef4444" />
        {isAdmin && <StatsCard icon="👥" value={s.totalUsers ?? 0} label="Total Users" color="#f59e0b" />}
      </div>

      <div className="grid-2" style={{ gap: 24 }}>
        {/* Recent Tasks */}
        <div>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16 }}>
            <h2 style={{ fontSize: 16, fontWeight: 700 }}>Recent Tasks</h2>
            <Link to="/tasks" style={{ fontSize: 13, color: 'var(--accent-light)', textDecoration: 'none' }}>View all →</Link>
          </div>
          {data?.recentTasks?.length === 0 ? (
            <div className="card" style={{ textAlign: 'center', padding: '32px', color: 'var(--text-muted)', fontSize: 14 }}>
              No tasks yet. <Link to="/projects" style={{ color: 'var(--accent-light)' }}>Create a project</Link> to get started.
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              {data?.recentTasks?.slice(0, 5).map(task => (
                <TaskCard key={task._id} task={task} onStatusChange={handleStatusChange} />
              ))}
            </div>
          )}
        </div>

        {/* Overdue Tasks */}
        <div>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16 }}>
            <h2 style={{ fontSize: 16, fontWeight: 700 }}>⚠️ Overdue Tasks</h2>
            <span style={{ fontSize: 12, color: 'var(--red)', fontWeight: 600 }}>{s.overdueTasks} total</span>
          </div>
          {data?.overdueTasks?.length === 0 ? (
            <div className="card" style={{ textAlign: 'center', padding: '32px', color: 'var(--green)', fontSize: 14 }}>
              🎉 All caught up! No overdue tasks.
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              {data?.overdueTasks?.map(task => (
                <TaskCard key={task._id} task={task} onStatusChange={handleStatusChange} />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
