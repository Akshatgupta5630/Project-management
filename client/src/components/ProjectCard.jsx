import { useNavigate } from 'react-router-dom'

const STATUS_CLS = { ACTIVE: 'badge-active', COMPLETED: 'badge-completed', ON_HOLD: 'badge-onhold' }

export default function ProjectCard({ project, onDelete, isAdmin }) {
  const navigate = useNavigate()
  const pct = project.taskCount > 0 ? Math.round((project.completedCount / project.taskCount) * 100) : 0

  return (
    <div className="project-card" onClick={() => navigate(`/projects/${project._id}`)}>
      <div>
        <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 8 }}>
          <div>
            <p className="project-card-name">{project.name}</p>
            <span className={`badge ${STATUS_CLS[project.status] || 'badge-active'}`} style={{ marginTop: 6 }}>
              {project.status}
            </span>
          </div>
          {isAdmin && (
            <button
              className="btn btn-ghost btn-sm"
              onClick={(e) => { e.stopPropagation(); onDelete(project._id) }}
              style={{ color: 'var(--red)', flexShrink: 0 }}
              title="Delete project"
            >🗑️</button>
          )}
        </div>
        {project.description && (
          <p className="project-card-desc" style={{ marginTop: 8 }}>{project.description}</p>
        )}
      </div>

      <div>
        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6, fontSize: 12, color: 'var(--text-secondary)' }}>
          <span>Progress</span>
          <span>{pct}%</span>
        </div>
        <div className="progress-bar-bg">
          <div className="progress-bar-fill" style={{ width: `${pct}%` }} />
        </div>
      </div>

      <div className="project-card-footer">
        <div className="project-members">
          {project.members?.slice(0, 4).map(m => (
            <div key={m.user._id} className="member-avatar" title={m.user.name}>
              {m.user.name?.charAt(0).toUpperCase()}
            </div>
          ))}
          {project.members?.length > 4 && (
            <div className="member-avatar" style={{ background: 'var(--bg-card)', border: '1px solid var(--border)', color: 'var(--text-muted)', fontSize: 10 }}>
              +{project.members.length - 4}
            </div>
          )}
        </div>
        <span className="project-task-count">
          {project.completedCount}/{project.taskCount} tasks
          {project.overdueCount > 0 && <span style={{ color: 'var(--red)', marginLeft: 6 }}>• {project.overdueCount} overdue</span>}
        </span>
      </div>
    </div>
  )
}
