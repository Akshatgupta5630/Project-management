import { Link } from 'react-router-dom'

const features = [
  { icon: '🛡️', title: 'Role-Based Access', desc: 'Separate Admin and Member roles with fine-grained permissions on every action.' },
  { icon: '📋', title: 'Task Tracking', desc: 'Create, assign, and track tasks through To Do → In Progress → Done lifecycle.' },
  { icon: '📊', title: 'Live Dashboard', desc: 'Real-time stats on tasks, overdue alerts, and project progress at a glance.' },
  { icon: '👥', title: 'Team Management', desc: 'Add members to projects, assign tasks, and collaborate seamlessly.' },
  { icon: '⏰', title: 'Overdue Alerts', desc: 'Automatic detection of overdue tasks so nothing slips through the cracks.' },
  { icon: '🔗', title: 'REST API', desc: 'Fully documented REST API endpoints powering every feature.' },
]

export default function Landing() {
  return (
    <div className="landing">
      <nav className="landing-nav">
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <div style={{ width: 36, height: 36, background: 'linear-gradient(135deg, var(--accent), var(--cyan))', borderRadius: 10, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 18 }}>⚡</div>
          <span style={{ fontSize: 18, fontWeight: 700, background: 'linear-gradient(135deg, var(--accent-light), var(--cyan))', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>TaskFlow</span>
        </div>
        <div style={{ display: 'flex', gap: 12 }}>
          <Link to="/login" className="btn btn-secondary">Log In</Link>
          <Link to="/register" className="btn btn-primary">Get Started</Link>
        </div>
      </nav>

      <section className="landing-hero">
        <div className="hero-badge">✨ Project Management Reimagined</div>
        <h1 className="hero-title">
          Ship projects faster with<br />
          <span className="gradient-text">intelligent teamwork</span>
        </h1>
        <p className="hero-desc">
          TaskFlow brings your team together with role-based access, real-time task tracking, and a stunning dashboard — all in one place.
        </p>
        <div className="hero-actions">
          <Link to="/register" className="btn btn-primary" style={{ padding: '13px 28px', fontSize: 15 }}>
            🚀 Start for Free
          </Link>
          <Link to="/login" className="btn btn-secondary" style={{ padding: '13px 28px', fontSize: 15 }}>
            Log In →
          </Link>
        </div>
      </section>

      <section className="landing-features">
        {features.map((f) => (
          <div key={f.title} className="feature-card">
            <div className="feature-icon">{f.icon}</div>
            <h3 className="feature-title">{f.title}</h3>
            <p className="feature-desc">{f.desc}</p>
          </div>
        ))}
      </section>
    </div>
  )
}
