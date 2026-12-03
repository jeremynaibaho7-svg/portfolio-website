
import { NavLink, useNavigate } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'

const menuItems = [
  { label: 'Dashboard', path: '/admin', icon: '⌂' },
  { label: 'Profile & About', path: '/admin/profile', icon: '◉' },
  { label: 'CV Management', path: '/admin/cv', icon: '▤' },
  { label: 'Experience', path: '/admin/experience', icon: '▣' },
  { label: 'Skills', path: '/admin/skills', icon: '⌘' },
  { label: 'Portfolio', path: '/admin/portfolio', icon: '▣' },
  { label: 'Media & Files', path: '/admin/media', icon: '▧' },
  { label: 'Education', path: '/admin/education', icon: '▤' },
{ label: 'Certifications', path: '/admin/certifications', icon: '▤' },

  
]

export default function Sidebar() {
  const { logout } = useAuth()
  const navigate = useNavigate()

  async function handleLogout() {
    const { error } = await logout()

    if (error) {
      alert('Logout gagal: ' + error.message)
      return
    }

    navigate('/login')
  }

  return (
    <aside className="flex min-h-screen w-64 shrink-0 flex-col border-r border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
      <div className="border-b border-slate-200 px-6 py-6 dark:border-slate-800">
        <h1 className="text-xl font-bold text-slate-900 dark:text-white">
          JFN Admin
        </h1>
        <p className="mt-1 text-xs text-slate-500">
          Portfolio Management
        </p>
      </div>

      <nav className="flex-1 space-y-1 px-3 py-5">
        <p className="mb-3 px-3 text-xs font-semibold uppercase tracking-wider text-slate-400">
          Main Menu
        </p>

        {menuItems.map((item) => (
          <NavLink
            key={item.path}
            to={item.path}
            end={item.path === '/admin'}
            className={({ isActive }) =>
              `flex items-center gap-3 rounded-lg px-3 py-3 text-sm font-medium transition ${
                isActive
                  ? 'bg-blue-600 text-white'
                  : 'text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800'
              }`
            }
          >
            <span className="w-5 text-center text-lg">{item.icon}</span>
            {item.label}
          </NavLink>
        ))}
      </nav>

      <div className="border-t border-slate-200 p-4 dark:border-slate-800">
        <button
          onClick={handleLogout}
          className="w-full rounded-lg px-3 py-3 text-left text-sm font-medium text-red-600 transition hover:bg-red-50 dark:hover:bg-red-950"
        >
          ↪ Logout
        </button>
      </div>
    </aside>
  )
}
