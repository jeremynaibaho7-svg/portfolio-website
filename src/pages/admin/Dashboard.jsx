
import { useEffect, useState } from 'react'

import Sidebar from '../../components/admin/Sidebar'
import AdminHeader from '../../components/admin/AdminHeader'
import StatCard from '../../components/admin/StatCard'
import { supabase } from '../../services/supabase/client'

export default function Dashboard() {
  const [stats, setStats] = useState({
    projects: 0,
    published: 0,
    skills: 0,
    categories: 0,
  })

  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    async function fetchStats() {
      setLoading(true)
      setError('')

      const results = await Promise.all([
        supabase.from('portfolios').select('*', {
          count: 'exact',
          head: true,
        }),

        supabase.from('portfolios')
          .select('*', { count: 'exact', head: true })
          .eq('status', 'published'),

        supabase.from('skills').select('*', {
          count: 'exact',
          head: true,
        }),

        supabase.from('portfolio_categories').select('*', {
          count: 'exact',
          head: true,
        }),
      ])

      const failed = results.find((result) => result.error)

      if (failed) {
        setError(failed.error.message)
      } else {
        setStats({
          projects: results[0].count ?? 0,
          published: results[1].count ?? 0,
          skills: results[2].count ?? 0,
          categories: results[3].count ?? 0,
        })
      }

      setLoading(false)
    }

    fetchStats()
  }, [])

  return (
    <div className="flex min-h-screen bg-slate-100 dark:bg-slate-950">
      <Sidebar />

      <main className="min-w-0 flex-1">
        <AdminHeader
          title="Dashboard"
          description="Ringkasan dan aktivitas portfolio website."
        />

        <div className="p-6">
          <div className="mb-8">
            <h2 className="text-xl font-bold text-slate-900 dark:text-white">
              Overview
            </h2>

            <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
              Informasi data website portfolio kamu.
            </p>
          </div>

          {error && (
            <div className="mb-6 rounded-lg bg-red-50 p-4 text-sm text-red-600 dark:bg-red-950 dark:text-red-300">
              Gagal mengambil data: {error}
            </div>
          )}

          <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
            <StatCard
              title="Total Projects"
              value={loading ? '...' : stats.projects}
              description="Seluruh project portfolio"
              icon="📁"
            />

            <StatCard
              title="Published Projects"
              value={loading ? '...' : stats.published}
              description="Project yang tampil di website"
              icon="🌐"
            />

            <StatCard
              title="Total Skills"
              value={loading ? '...' : stats.skills}
              description="Skill yang tersimpan"
              icon="💻"
            />

            <StatCard
              title="Categories"
              value={loading ? '...' : stats.categories}
              description="Kategori portfolio"
              icon="🗂️"
            />
          </div>

          <div className="mt-8 rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
            <h2 className="text-lg font-bold text-slate-900 dark:text-white">
              Welcome to Admin Panel
            </h2>

            <p className="mt-2 text-sm leading-6 text-slate-500 dark:text-slate-400">
              Gunakan menu di sebelah kiri untuk mengelola profil,
              CV, skills, project portfolio, dan file website.
              Semua perubahan nantinya akan tersimpan ke Supabase.
            </p>

            <div className="mt-5 rounded-lg bg-blue-50 p-4 text-sm text-blue-700 dark:bg-blue-950 dark:text-blue-300">
              Sistem administrasi portfolio sudah terhubung
              dengan database Supabase.
            </div>
          </div>
        </div>
      </main>
    </div>
  )
}
