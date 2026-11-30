
import { useAuth } from '../../context/AuthContext'

export default function AdminHeader({ title, description }) {
  const { user } = useAuth()

  const initial = user?.email?.charAt(0).toUpperCase() || 'A'

  return (
    <header className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 bg-white px-6 py-5 dark:border-slate-800 dark:bg-slate-900">
      <div>
        <h1 className="text-2xl font-bold text-slate-900 dark:text-white">
          {title || 'Dashboard'}
        </h1>

        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
          {description || 'Kelola website portfolio kamu.'}
        </p>
      </div>

      <div className="flex items-center gap-3">
        <div className="hidden text-right sm:block">
          <p className="text-sm font-semibold text-slate-800 dark:text-white">
            Administrator
          </p>

          <p className="text-xs text-slate-500 dark:text-slate-400">
            {user?.email}
          </p>
        </div>

        <div className="flex h-10 w-10 items-center justify-center rounded-full bg-blue-600 font-bold text-white">
          {initial}
        </div>
      </div>
    </header>
  )
}
