const STATUS_MAP = {
  TODO: { label: 'To Do', cls: 'badge-todo' },
  IN_PROGRESS: { label: 'In Progress', cls: 'badge-progress' },
  DONE: { label: 'Done', cls: 'badge-done' },
  OVERDUE: { label: 'Overdue', cls: 'badge-overdue' },
}

const PRIORITY_MAP = {
  LOW: { label: 'Low', cls: 'badge-low' },
  MEDIUM: { label: 'Medium', cls: 'badge-medium' },
  HIGH: { label: 'High', cls: 'badge-high' },
}

function formatDate(d) {
  if (!d) return null
  return new Date(d).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
}

export default function TaskCard({ task, onEdit, onDelete, onStatusChange }) {
  const status = STATUS_MAP[task.status] || STATUS_MAP.TODO
  const priority = PRIORITY_MAP[task.priority] || PRIORITY_MAP.MEDIUM
  const isOverdue = task.status === 'OVERDUE' || (task.dueDate && new Date(task.dueDate) < new Date() && task.status !== 'DONE')

  const nextStatus = { TODO: 'IN_PROGRESS', IN_PROGRESS: 'DONE', DONE: 'TODO', OVERDUE: 'IN_PROGRESS' }

  return (
    <div className="task-card fade-in">
      <div className="task-card-header">
        <div>
          <p className="task-card-title">{task.title}</p>
          {task.description && (
            <p style={{ fontSize: 13, color: 'var(--text-secondary)', marginTop: 4 }}>
              {task.description.length > 80 ? task.description.slice(0, 80) + '…' : task.description}
            </p>
          )}
        </div>
        <div className="task-card-actions">
          {onEdit && <button className="btn btn-ghost btn-sm" onClick={() => onEdit(task)} title="Edit">✏️</button>}
          {onDelete && <button className="btn btn-ghost btn-sm" onClick={() => onDelete(task._id)} title="Delete">🗑️</button>}
        </div>
      </div>

      <div className="task-card-meta">
        <span className={`badge ${status.cls}`}>{status.label}</span>
        <span className={`badge ${priority.cls}`}>{priority.label}</span>
        {task.project?.name && <span className="badge badge-active">{task.project.name}</span>}
      </div>

      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginTop: 10 }}>
        <div style={{ display: 'flex', gap: 12 }}>
          {task.assignee && (
            <span className="task-card-assignee">👤 {task.assignee.name}</span>
          )}
          {task.dueDate && (
            <span className={`task-card-due ${isOverdue ? 'overdue' : ''}`}>
              📅 {formatDate(task.dueDate)}
            </span>
          )}
        </div>
        {onStatusChange && task.status !== 'DONE' && (
          <button
            className="btn btn-sm btn-secondary"
            onClick={() => onStatusChange(task._id, nextStatus[task.status])}
            style={{ fontSize: 12 }}
          >
            {task.status === 'TODO' ? '▶ Start' : '✓ Done'}
          </button>
        )}
      </div>
    </div>
  )
}
