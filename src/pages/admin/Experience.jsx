
import { useEffect, useState } from 'react'
import { supabase } from '../../services/supabase/client'
import Sidebar from '../../components/admin/Sidebar'
import AdminHeader from '../../components/admin/AdminHeader'

const initialForm = {
  company: '',
  position: '',
  employment_type: '',
  location: '',
  start_date: '',
  end_date: '',
  is_current: false,
  description: '',
}

export default function Experience() {
  const [experiences, setExperiences] = useState([])
  const [form, setForm] = useState(initialForm)
  const [editingId, setEditingId] = useState(null)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  async function fetchExperiences() {
    setLoading(true)
    setError('')

    const { data, error } = await supabase
      .from('work_experiences')
      .select('*')
      .order('sort_order', { ascending: true })

    if (error) {
      setError(error.message)
    } else {
      setExperiences(data || [])
    }

    setLoading(false)
  }

  useEffect(() => {
    fetchExperiences()
  }, [])

  function handleChange(e) {
    const { name, value, type, checked } = e.target

    setForm((prev) => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value,
    }))
  }

  async function handleSubmit(e) {
    e.preventDefault()
    setSaving(true)
    setError('')

    const payload = {
      ...form,
      end_date: form.is_current || !form.end_date
        ? null
        : form.end_date,
      start_date: form.start_date || null,
      sort_order: editingId
        ? experiences.find((item) => item.id === editingId)?.sort_order ?? 0
        : experiences.length + 1,
    }

    const { error } = editingId
      ? await supabase
          .from('work_experiences')
          .update(payload)
          .eq('id', editingId)
      : await supabase
          .from('work_experiences')
          .insert(payload)

    if (error) {
      setError(error.message)
    } else {
      resetForm()
      await fetchExperiences()
    }

    setSaving(false)
  }

  function resetForm() {
    setForm(initialForm)
    setEditingId(null)
  }

  function editExperience(item) {
    setEditingId(item.id)

    setForm({
      company: item.company || '',
      position: item.position || '',
      employment_type: item.employment_type || '',
      location: item.location || '',
      start_date: item.start_date || '',
      end_date: item.end_date || '',
      is_current: item.is_current || false,
      description: item.description || '',
    })

    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  async function deleteExperience(id) {
    const confirmed = window.confirm(
      'Yakin ingin menghapus pengalaman kerja ini?'
    )

    if (!confirmed) return

    setError('')

    const { error } = await supabase
      .from('work_experiences')
      .delete()
      .eq('id', id)

    if (error) {
      setError(error.message)
    } else {
      await fetchExperiences()
    }
  }

  return (
    <div className="min-h-screen bg-gray-100 dark:bg-gray-950 md:flex">
      <Sidebar />

      <main className="min-w-0 flex-1 p-6 md:p-8">
        <AdminHeader
          title="Experience Management"
          description="Kelola pengalaman kerja profesional."
        />

        {error && (
          <div className="mt-6 rounded-lg bg-red-100 p-4 text-red-700">
            {error}
          </div>
        )}

        <section className="mt-8 rounded-xl bg-white p-6 shadow-sm dark:bg-gray-900">
          <h2 className="mb-5 text-lg font-semibold">
            {editingId ? 'Edit Pengalaman Kerja' : 'Tambah Pengalaman Kerja'}
          </h2>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid gap-4 md:grid-cols-2">
              <input
                name="company"
                value={form.company}
                onChange={handleChange}
                placeholder="Nama perusahaan"
                className="rounded-lg border border-gray-300 bg-transparent px-4 py-3"
                required
              />

              <input
                name="position"
                value={form.position}
                onChange={handleChange}
                placeholder="Posisi pekerjaan"
                className="rounded-lg border border-gray-300 bg-transparent px-4 py-3"
                required
              />

              <input
                name="employment_type"
                value={form.employment_type}
                onChange={handleChange}
                placeholder="Jenis pekerjaan (Full-time, Internship, dll.)"
                className="rounded-lg border border-gray-300 bg-transparent px-4 py-3"
              />

              <input
                name="location"
                value={form.location}
                onChange={handleChange}
                placeholder="Lokasi pekerjaan"
                className="rounded-lg border border-gray-300 bg-transparent px-4 py-3"
              />

              <div>
                <label className="mb-1 block text-sm text-gray-500">
                  Tanggal mulai
                </label>
                <input
                  type="date"
                  name="start_date"
                  value={form.start_date}
                  onChange={handleChange}
                  className="w-full rounded-lg border border-gray-300 bg-transparent px-4 py-3"
                />
              </div>

              <div>
                <label className="mb-1 block text-sm text-gray-500">
                  Tanggal selesai
                </label>
                <input
                  type="date"
                  name="end_date"
                  value={form.end_date}
                  onChange={handleChange}
                  disabled={form.is_current}
                  className="w-full rounded-lg border border-gray-300 bg-transparent px-4 py-3 disabled:opacity-50"
                />
              </div>
            </div>

            <label className="flex items-center gap-2 text-sm">
              <input
                type="checkbox"
                name="is_current"
                checked={form.is_current}
                onChange={handleChange}
              />
              Masih bekerja di sini
            </label>

            <textarea
              name="description"
              value={form.description}
              onChange={handleChange}
              placeholder="Deskripsi pekerjaan dan tanggung jawab..."
              rows={4}
              className="w-full rounded-lg border border-gray-300 bg-transparent px-4 py-3"
            />

            <div className="flex flex-wrap gap-3">
              <button
                type="submit"
                disabled={saving}
                className="rounded-lg bg-blue-600 px-5 py-3 font-medium text-white hover:bg-blue-700 disabled:opacity-50"
              >
                {saving
                  ? 'Menyimpan...'
                  : editingId
                    ? 'Simpan Perubahan'
                    : 'Tambah Pengalaman'}
              </button>

              {editingId && (
                <button
                  type="button"
                  onClick={resetForm}
                  className="rounded-lg bg-gray-200 px-5 py-3 text-gray-700 dark:bg-gray-700 dark:text-white"
                >
                  Batal Edit
                </button>
              )}
            </div>
          </form>
        </section>

        <section className="mt-8 rounded-xl bg-white p-6 shadow-sm dark:bg-gray-900">
          <h2 className="mb-5 text-lg font-semibold">
            Daftar Pengalaman Kerja ({experiences.length})
          </h2>

          {loading ? (
            <p className="text-gray-500">Memuat data...</p>
          ) : experiences.length === 0 ? (
            <p className="text-gray-500">
              Belum ada pengalaman kerja.
            </p>
          ) : (
            <div className="space-y-4">
              {experiences.map((item) => (
                <div
                  key={item.id}
                  className="rounded-lg border border-gray-200 p-4 dark:border-gray-700"
                >
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <h3 className="font-semibold">{item.position}</h3>
                      <p className="text-blue-600">{item.company}</p>
                      <p className="mt-1 text-sm text-gray-500">
                        {item.employment_type || 'Jenis pekerjaan tidak diisi'}
                        {item.location ? ` · ${item.location}` : ''}
                      </p>
                      <p className="mt-1 text-sm text-gray-500">
                        {item.start_date || '-'} — {item.is_current
                          ? 'Sekarang'
                          : item.end_date || '-'}
                      </p>
                    </div>

                    <div className="flex gap-3">
                      <button
                        onClick={() => editExperience(item)}
                        className="text-sm text-blue-600"
                      >
                        Edit
                      </button>

                      <button
                        onClick={() => deleteExperience(item.id)}
                        className="text-sm text-red-600"
                      >
                        Hapus
                      </button>
                    </div>
                  </div>

                  {item.description && (
                    <p className="mt-3 whitespace-pre-line text-sm text-gray-600 dark:text-gray-300">
                      {item.description}
                    </p>
                  )}
                </div>
              ))}
            </div>
          )}
        </section>
      </main>
    </div>
  )
}
