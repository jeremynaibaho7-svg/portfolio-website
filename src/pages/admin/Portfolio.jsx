
import { useEffect, useState } from 'react'
import { supabase } from '../../services/supabase/client'
import Sidebar from '../../components/admin/Sidebar'
import AdminHeader from '../../components/admin/AdminHeader'

export default function Portfolio() {
  const [categories, setCategories] = useState([])
  const [projects, setProjects] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const [categoryName, setCategoryName] = useState('')
  const [projectTitle, setProjectTitle] = useState('')
  const [projectCategory, setProjectCategory] = useState('')
  const [shortDescription, setShortDescription] = useState('')
  const [description, setDescription] = useState('')
  const [role, setRole] = useState('')
  const [tools, setTools] = useState('')
  const [status, setStatus] = useState('draft')
  const [featured, setFeatured] = useState(false)
  const [saving, setSaving] = useState(false)
  const [editingId, setEditingId] = useState(null)

  async function fetchData() {
    setLoading(true)
    setError('')

    const [categoryResult, projectResult] = await Promise.all([
      supabase
        .from('portfolio_categories')
        .select('*')
        .order('sort_order'),

      supabase
        .from('portfolios')
        .select('*')
        .order('created_at', { ascending: false }),
    ])

    if (categoryResult.error || projectResult.error) {
      setError(
        categoryResult.error?.message ||
        projectResult.error?.message
      )
    } else {
      setCategories(categoryResult.data || [])
      setProjects(projectResult.data || [])
    }

    setLoading(false)
  }

  useEffect(() => {
    fetchData()
  }, [])

  function makeSlug(value) {
    return value
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '')
  }

  async function addCategory(e) {
    e.preventDefault()

    if (!categoryName.trim()) return

    setError('')

    const { error } = await supabase
      .from('portfolio_categories')
      .insert({
        name: categoryName.trim(),
        slug: makeSlug(categoryName),
        sort_order: categories.length + 1,
      })

    if (error) {
      setError(error.message)
    } else {
      setCategoryName('')
      await fetchData()
    }
  }

  function resetForm() {
    setProjectTitle('')
    setProjectCategory('')
    setShortDescription('')
    setDescription('')
    setRole('')
    setTools('')
    setStatus('draft')
    setFeatured(false)
    setEditingId(null)
  }

  async function saveProject(e) {
    e.preventDefault()

    if (!projectTitle.trim()) {
      setError('Judul proyek wajib diisi.')
      return
    }

    setSaving(true)
    setError('')

    const projectData = {
      title: projectTitle.trim(),
      slug: makeSlug(projectTitle),
      category_id: projectCategory || null,
      short_description: shortDescription.trim(),
      description: description.trim(),
      role: role.trim(),
      tools: tools.split(',').map(item => item.trim()).filter(Boolean),
      status,
      featured,
    }

    const query = editingId
      ? supabase.from('portfolios').update(projectData).eq('id', editingId)
      : supabase.from('portfolios').insert(projectData)

    const { error } = await query

    if (error) {
      setError(error.message)
    } else {
      resetForm()
      await fetchData()
    }

    setSaving(false)
  }

  function startEdit(project) {
    setEditingId(project.id)
    setProjectTitle(project.title || '')
    setProjectCategory(project.category_id || '')
    setShortDescription(project.short_description || '')
    setDescription(project.description || '')
    setRole(project.role || '')
    setTools((project.tools || []).join(', '))
    setStatus(project.status || 'draft')
    setFeatured(project.featured || false)

    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  async function deleteProject(project) {
    const confirmed = window.confirm(
      `Yakin ingin menghapus proyek "${project.title}"?`
    )

    if (!confirmed) return

    setError('')

    const { error } = await supabase
      .from('portfolios')
      .delete()
      .eq('id', project.id)

    if (error) {
      setError(error.message)
    } else {
      await fetchData()
    }
  }

  return (
    <div className="min-h-screen bg-gray-100 dark:bg-gray-950 md:flex">
      <Sidebar />

      <main className="min-w-0 flex-1 p-6 md:p-8">
        <AdminHeader
          title="Portfolio Management"
          description="Kelola kategori dan proyek portfolio."
        />

        {error && (
          <div className="mt-6 rounded-lg bg-red-100 p-4 text-red-700">
            {error}
          </div>
        )}

        <section className="mt-8 rounded-xl bg-white p-6 shadow-sm dark:bg-gray-900">
          <h2 className="mb-4 text-lg font-semibold">
            Tambah Kategori Proyek
          </h2>

          <form onSubmit={addCategory} className="flex flex-col gap-3 sm:flex-row">
            <input
              value={categoryName}
              onChange={e => setCategoryName(e.target.value)}
              placeholder="Contoh: Network Monitoring"
              className="flex-1 rounded-lg border border-gray-300 bg-transparent px-4 py-3"
              required
            />

            <button
              className="rounded-lg bg-blue-600 px-5 py-3 text-white"
              type="submit"
            >
              Tambah Kategori
            </button>
          </form>

          <div className="mt-4 flex flex-wrap gap-2">
            {categories.map(category => (
              <span
                key={category.id}
                className="rounded-lg bg-gray-100 px-3 py-2 text-sm dark:bg-gray-800"
              >
                {category.name}
              </span>
            ))}
          </div>
        </section>

        <section className="mt-6 rounded-xl bg-white p-6 shadow-sm dark:bg-gray-900">
          <h2 className="mb-4 text-lg font-semibold">
            {editingId ? 'Edit Proyek' : 'Tambah Proyek'}
          </h2>

          <form onSubmit={saveProject} className="space-y-4">
            <input
              value={projectTitle}
              onChange={e => setProjectTitle(e.target.value)}
              placeholder="Judul proyek"
              className="w-full rounded-lg border border-gray-300 bg-transparent px-4 py-3"
              required
            />

            <select
              value={projectCategory}
              onChange={e => setProjectCategory(e.target.value)}
              className="w-full rounded-lg border border-gray-300 bg-transparent px-4 py-3"
            >
              <option value="">Pilih kategori proyek</option>
              {categories.map(category => (
                <option key={category.id} value={category.id}>
                  {category.name}
                </option>
              ))}
            </select>

            <input
              value={shortDescription}
              onChange={e => setShortDescription(e.target.value)}
              placeholder="Deskripsi singkat"
              className="w-full rounded-lg border border-gray-300 bg-transparent px-4 py-3"
            />

            <textarea
              value={description}
              onChange={e => setDescription(e.target.value)}
              placeholder="Deskripsi lengkap proyek"
              rows={4}
              className="w-full rounded-lg border border-gray-300 bg-transparent px-4 py-3"
            />

            <input
              value={role}
              onChange={e => setRole(e.target.value)}
              placeholder="Peran kamu dalam proyek"
              className="w-full rounded-lg border border-gray-300 bg-transparent px-4 py-3"
            />

            <input
              value={tools}
              onChange={e => setTools(e.target.value)}
              placeholder="Tools, pisahkan dengan koma. Contoh: MikroTik, Zabbix"
              className="w-full rounded-lg border border-gray-300 bg-transparent px-4 py-3"
            />

            <div>
              <label className="mb-2 block text-sm font-medium">
                Status proyek
              </label>
              <select
                value={status}
                onChange={e => setStatus(e.target.value)}
                className="w-full rounded-lg border border-gray-300 bg-transparent px-4 py-3"
              >
                <option value="draft">Draft</option>
                <option value="published">Published</option>
              </select>
            </div>

            <label className="flex items-center gap-2">
              <input
                type="checkbox"
                checked={featured}
                onChange={e => setFeatured(e.target.checked)}
              />
              Jadikan proyek unggulan
            </label>

            <div className="flex flex-wrap gap-3">
              <button
                type="submit"
                disabled={saving}
                className="rounded-lg bg-blue-600 px-5 py-3 text-white disabled:opacity-50"
              >
                {saving ? 'Menyimpan...' : editingId ? 'Simpan Perubahan' : 'Tambah Proyek'}
              </button>

              {editingId && (
                <button
                  type="button"
                  onClick={resetForm}
                  className="rounded-lg bg-gray-200 px-5 py-3 text-gray-800"
                >
                  Batal Edit
                </button>
              )}
            </div>
          </form>
        </section>

        <section className="mt-6 rounded-xl bg-white p-6 shadow-sm dark:bg-gray-900">
          <h2 className="mb-4 text-lg font-semibold">Daftar Proyek</h2>

          {loading ? (
            <p>Memuat data...</p>
          ) : projects.length === 0 ? (
            <p className="text-gray-500">Belum ada proyek.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b dark:border-gray-700">
                    <th className="py-3 pr-4">Judul</th>
                    <th className="py-3 pr-4">Status</th>
                    <th className="py-3 pr-4">Unggulan</th>
                    <th className="py-3">Aksi</th>
                  </tr>
                </thead>

                <tbody>
                  {projects.map(project => (
                    <tr key={project.id} className="border-b dark:border-gray-800">
                      <td className="py-4 pr-4 font-medium">
                        {project.title}
                      </td>

                      <td className="py-4 pr-4">
                        {project.status}
                      </td>

                      <td className="py-4 pr-4">
                        {project.featured ? 'Ya' : 'Tidak'}
                      </td>

                      <td className="py-4">
                        <div className="flex gap-3">
                          <button
                            onClick={() => startEdit(project)}
                            className="text-blue-600"
                          >
                            Edit
                          </button>

                          <button
                            onClick={() => deleteProject(project)}
                            className="text-red-600"
                          >
                            Hapus
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </main>
    </div>
  )
}
