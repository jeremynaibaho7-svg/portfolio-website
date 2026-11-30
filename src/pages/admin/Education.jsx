

import { useEffect, useState } from 'react'
import { supabase } from '../../services/supabase/client'
import Sidebar from '../../components/admin/Sidebar'
import AdminHeader from '../../components/admin/AdminHeader'



const initialForm = {
  institution: '',
  degree: '',
  major: '',
  location: '',
  start_date: '',
  end_date: '',
  is_current: false,
  description: '',
}

export default function Education() {
  const [educations, setEducations] = useState([])
  const [form, setForm] = useState(initialForm)
  const [editingId, setEditingId] = useState(null)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  async function fetchEducations() {
    setLoading(true)
    setError('')

    const { data, error } = await supabase
      .from('educations')
      .select('*')
      .order('sort_order', { ascending: true })

    if (error) {
      setError(error.message)
    } else {
      setEducations(data || [])
    }

    setLoading(false)
  }

  useEffect(() => {
    fetchEducations()
  }, [])

  function handleChange(e) {
    const { name, value, type, checked } = e.target

    setForm((prev) => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value,
      ...(name === 'is_current' && checked
        ? { end_date: '' }
        : {}),
    }))
  }

  function resetForm() {
    setForm(initialForm)
    setEditingId(null)
    setError('')
    setSuccess('')
  }

  async function handleSubmit(e) {
    e.preventDefault()
    setSaving(true)
    setError('')
    setSuccess('')

    const payload = {
      institution: form.institution.trim(),
      degree: form.degree.trim() || null,
      major: form.major.trim() || null,
      location: form.location.trim() || null,
      start_date: form.start_date || null,
      end_date: form.is_current ? null : form.end_date || null,
      is_current: form.is_current,
      description: form.description.trim() || null,
    }

    let result

    if (editingId) {
      result = await supabase
        .from('educations')
        .update(payload)
        .eq('id', editingId)
    } else {
      result = await supabase
        .from('educations')
        .insert({
          ...payload,
          sort_order: educations.length + 1,
        })
    }

    if (result.error) {
      setError(result.error.message)
    } else {
      setSuccess(
        editingId
          ? 'Data pendidikan berhasil diperbarui.'
          : 'Data pendidikan berhasil ditambahkan.'
      )

      resetForm()
      await fetchEducations()
    }

    setSaving(false)
  }

  function handleEdit(item) {
    setEditingId(item.id)
    setForm({
      institution: item.institution || '',
      degree: item.degree || '',
      major: item.major || '',
      location: item.location || '',
      start_date: item.start_date || '',
      end_date: item.end_date || '',
      is_current: item.is_current || false,
      description: item.description || '',
    })

    setError('')
    setSuccess('')
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  async function handleDelete(id) {
    const confirmed = window.confirm(
      'Yakin ingin menghapus data pendidikan ini?'
    )

    if (!confirmed) return

    setError('')
    setSuccess('')

    const { error } = await supabase
      .from('educations')
      .delete()
      .eq('id', id)

    if (error) {
      setError(error.message)
    } else {
      setSuccess('Data pendidikan berhasil dihapus.')
      if (editingId === id) resetForm()
      await fetchEducations()
    }
  }

  return (
  <div className="min-h-screen bg-gray-100 dark:bg-gray-950 md:flex">
  <Sidebar />

  <main className="min-w-0 flex-1 p-6 md:p-8">
    <AdminHeader
      title="Education Management"
      description="Kelola riwayat pendidikan akademik."
    />

        <div className="mt-6 mb-6">
          <h1 className="text-2xl font-bold text-gray-900">
            Education
          </h1>
          <p className="text-sm text-gray-500 mt-1">
            Kelola riwayat pendidikan yang ditampilkan pada portfolio.
          </p>
        </div>

        {error && (
          <div className="mb-4 rounded-lg bg-red-100 p-3 text-sm text-red-700">
            {error}
          </div>
        )}

        {success && (
          <div className="mb-4 rounded-lg bg-green-100 p-3 text-sm text-green-700">
            {success}
          </div>
        )}

        <section className="bg-white rounded-xl shadow-sm p-5 mb-8">
          <h2 className="text-lg font-semibold mb-5">
            {editingId ? 'Edit Education' : 'Add Education'}
          </h2>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium mb-1">
                Institution *
              </label>
              <input
                name="institution"
                value={form.institution}
                onChange={handleChange}
                required
                className="w-full rounded-lg border border-gray-300 p-3"
                placeholder="Universitas Sumatera Utara"
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium mb-1">
                  Degree
                </label>
                <input
                  name="degree"
                  value={form.degree}
                  onChange={handleChange}
                  className="w-full rounded-lg border border-gray-300 p-3"
                  placeholder="S1"
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-1">
                  Major
                </label>
                <input
                  name="major"
                  value={form.major}
                  onChange={handleChange}
                  className="w-full rounded-lg border border-gray-300 p-3"
                  placeholder="Ilmu Komputer"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium mb-1">
                Location
              </label>
              <input
                name="location"
                value={form.location}
                onChange={handleChange}
                className="w-full rounded-lg border border-gray-300 p-3"
                placeholder="Medan, Indonesia"
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium mb-1">
                  Start Date
                </label>
                <input
                  type="date"
                  name="start_date"
                  value={form.start_date}
                  onChange={handleChange}
                  className="w-full rounded-lg border border-gray-300 p-3"
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-1">
                  End Date
                </label>
                <input
                  type="date"
                  name="end_date"
                  value={form.end_date}
                  onChange={handleChange}
                  disabled={form.is_current}
                  className="w-full rounded-lg border border-gray-300 p-3 disabled:bg-gray-100"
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
              Currently studying here
            </label>

            <div>
              <label className="block text-sm font-medium mb-1">
                Description
              </label>
              <textarea
                name="description"
                value={form.description}
                onChange={handleChange}
                rows={4}
                className="w-full rounded-lg border border-gray-300 p-3"
                placeholder="Deskripsi pendidikan, kegiatan, atau pencapaian..."
              />
            </div>

            <div className="flex flex-wrap gap-3">
              <button
                type="submit"
                disabled={saving}
                className="rounded-lg bg-blue-600 px-5 py-3 text-white hover:bg-blue-700 disabled:opacity-50"
              >
                {saving
                  ? 'Saving...'
                  : editingId
                    ? 'Update Education'
                    : 'Save Education'}
              </button>

              {editingId && (
                <button
                  type="button"
                  onClick={resetForm}
                  className="rounded-lg border border-gray-300 px-5 py-3"
                >
                  Cancel
                </button>
              )}
            </div>
          </form>
        </section>

        <section className="bg-white rounded-xl shadow-sm p-5">
          <h2 className="text-lg font-semibold mb-5">
            Education History ({educations.length})
          </h2>

          {loading ? (
            <p className="text-gray-500">Loading education data...</p>
          ) : educations.length === 0 ? (
            <p className="text-gray-500">
              Belum ada data pendidikan.
            </p>
          ) : (
            <div className="space-y-4">
              {educations.map((item) => (
                <div
                  key={item.id}
                  className="border border-gray-200 rounded-lg p-4"
                >
                  <div className="flex flex-col md:flex-row md:justify-between gap-4">
                    <div>
                      <h3 className="font-semibold text-gray-900">
                        {item.institution}
                      </h3>

                      <p className="text-sm text-gray-600">
                        {[item.degree, item.major]
                          .filter(Boolean)
                          .join(' - ')}
                      </p>

                      <p className="text-sm text-gray-500 mt-1">
                        {item.location}
                      </p>

                      <p className="text-sm text-gray-500 mt-1">
                        {item.start_date || 'Tanggal belum diisi'}
                        {' — '}
                        {item.is_current
                          ? 'Currently studying'
                          : item.end_date || 'Present'}
                      </p>

                      {item.description && (
                        <p className="text-sm text-gray-600 mt-2 whitespace-pre-line">
                          {item.description}
                        </p>
                      )}
                    </div>

                    <div className="flex gap-2 shrink-0">
                      <button
                        onClick={() => handleEdit(item)}
                        className="rounded-lg bg-yellow-100 px-3 py-2 text-sm text-yellow-800"
                      >
                        Edit
                      </button>

                      <button
                        onClick={() => handleDelete(item.id)}
                        className="rounded-lg bg-red-100 px-3 py-2 text-sm text-red-700"
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      </main>
    </div>
  )
}
