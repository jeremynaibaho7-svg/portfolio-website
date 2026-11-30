
export default function StatCard({ title, value, description, icon }) {
  return (
    <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900">
      <div className="flex items-center justify-between">
        <p className="text-sm font-medium text-slate-500 dark:text-slate-400">
          {title}
        </p>

        <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-blue-50 text-xl dark:bg-blue-950">
          {icon}
        </div>
      </div>

      <h2 className="mt-4 text-3xl font-bold text-slate-900 dark:text-white">
        {value}
      </h2>

      <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">
        {description}
      </p>
    </div>
  )
}
