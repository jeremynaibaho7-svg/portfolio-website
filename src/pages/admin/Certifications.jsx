
import { useEffect, useState } from 'react'
import { supabase } from '../../services/supabase/client'
import Sidebar from '../../components/admin/Sidebar'
import AdminHeader from '../../components/admin/AdminHeader'

const initialForm = {
  name: '',
  issuer: '',
  credential_id: '',
  credential_url: '',
  issue_date: '',
  expiry_date: '',
  does_not_expire: false,
  description: '',
  pdf_file_path: '',
  image_file_path: '',
}

const MAX_IMAGE_SIZE = 5 * 1024 * 1024
const MAX_PDF_SIZE = 10 * 1024 * 1024

function getPublicUrl(bucket, path) {
  if (!path) return ''

  return supabase.storage
    .from(bucket)
    .getPublicUrl(path).data.publicUrl
}

function validateFile(file, type) {
  if (!file) return ''

  if (type === 'image') {
    const allowedTypes = [
      'image/jpeg',
      'image/png',
      'image/webp',
    ]

    if (!allowedTypes.includes(file.type)) {
      return 'Foto sertifikat harus JPG, PNG, atau WebP.'
    }

    if (file.size > MAX_IMAGE_SIZE) {
      return 'Ukuran foto maksimal 5 MB.'
    }
  }

  if (type === 'pdf') {
    if (file.type !== 'application/pdf') {
      return 'File sertifikat harus berformat PDF.'
    }

    if (file.size > MAX_PDF_SIZE) {
      return 'Ukuran PDF maksimal 10 MB.'
    }
  }

  return ''
}

async function uploadFile(bucket, file) {
  const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, '-')
  const filePath = `${crypto.randomUUID()}-${safeName}`

  const { error } = await supabase.storage
    .from(bucket)
    .upload(filePath, file, {
      upsert: false,
      contentType: file.type,
    })

  if (error) throw error

  return filePath
}

async function removeFiles(bucket, paths) {
  const validPaths = paths.filter(Boolean)

  if (!validPaths.length) return

  const { error } = await supabase.storage
    .from(bucket)
    .remove(validPaths)

  if (error) {
    console.error(`Gagal menghapus file dari ${bucket}:`, error.message)
  }
}

export default function Certifications() {
  const [certifications, setCertifications] = useState([])
  const [form, setForm] = useState(initialForm)
  const [imageFile, setImageFile] = useState(null)
  const [pdfFile, setPdfFile] = useState(null)
  const [editingId, setEditingId] = useState(null)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  async function fetchCertifications() {
    setLoading(true)
    setError('')

    const { data, error } = await supabase
      .from('certifications')
      .select('*')
      .order('sort_order', { ascending: true })

    if (error) {
      setError(error.message)
    } else {
      setCertifications(data || [])
    }

    setLoading(false)
  }

  useEffect(() => {
    fetchCertifications()
  }, [])

  function handleChange(e) {
    const { name, value, type, checked } = e.target

    setForm((prev) => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value,
      ...(name === 'does_not_expire' && checked
        ? { expiry_date: '' }
        : {}),
    }))
  }

  function resetForm() {
    setForm(initialForm)
    setImageFile(null)
    setPdfFile(null)
    setEditingId(null)
    setError('')
    setSuccess('')
  }

  async function handleSubmit(e) {
    e.preventDefault()

    setSaving(true)
    setError('')
    setSuccess('')

    const imageError = validateFile(imageFile, 'image')
    const pdfError = validateFile(pdfFile, 'pdf')

    if (imageError || pdfError) {
      setError(imageError || pdfError)
      setSaving(false)
      return
    }

    const oldImagePath = form.image_file_path
    const oldPdfPath = form.pdf_file_path

    const uploadedImages = []
    const uploadedPdfs = []

    try {
      let imagePath = oldImagePath
      let pdfPath = oldPdfPath

      if (imageFile) {
        imagePath = await uploadFile(
          'certification-images',
          imageFile
        )
        uploadedImages.push(imagePath)
      }

      if (pdfFile) {
        pdfPath = await uploadFile(
          'certification-pdfs',
          pdfFile
        )
        uploadedPdfs.push(pdfPath)
      }

      const payload = {
        name: form.name.trim(),
        issuer: form.issuer.trim() || null,
        credential_id: form.credential_id.trim() || null,
        credential_url: form.credential_url.trim() || null,
        issue_date: form.issue_date || null,
        expiry_date: form.does_not_expire
          ? null
          : form.expiry_date || null,
        does_not_expire: form.does_not_expire,
        description: form.description.trim() || null,
        image_file_path: imagePath || null,
        pdf_file_path: pdfPath || null,
      }

      let result

      if (editingId) {
        result = await supabase
          .from('certifications')
          .update(payload)
          .eq('id', editingId)
      } else {
        result = await supabase
          .from('certifications')
          .insert({
            ...payload,
            sort_order: certifications.length + 1,
          })
      }

      if (result.error) throw result.error

      // Hapus file lama setelah data berhasil diperbarui.
      if (editingId) {
        if (imageFile && oldImagePath) {
          await removeFiles('certification-images', [oldImagePath])
        }

        if (pdfFile && oldPdfPath) {
          await removeFiles('certification-pdfs', [oldPdfPath])
        }
      }

      resetForm()
      setSuccess(
        editingId
          ? 'Sertifikat berhasil diperbarui.'
          : 'Sertifikat berhasil ditambahkan.'
      )

      await fetchCertifications()
    } catch (err) {
      // Bersihkan file baru jika proses penyimpanan gagal.
      await removeFiles('certification-images', uploadedImages)
      await removeFiles('certification-pdfs', uploadedPdfs)

      setError(err.message || 'Terjadi kesalahan saat menyimpan sertifikat.')
    } finally {
      setSaving(false)
    }
  }

  function handleEdit(item) {
    setEditingId(item.id)

    setForm({
      name: item.name || '',
      issuer: item.issuer || '',
      credential_id: item.credential_id || '',
      credential_url: item.credential_url || '',
      issue_date: item.issue_date || '',
      expiry_date: item.expiry_date || '',
      does_not_expire: item.does_not_expire || false,
      description: item.description || '',
      pdf_file_path: item.pdf_file_path || '',
      image_file_path: item.image_file_path || '',
    })

    setImageFile(null)
    setPdfFile(null)
    setError('')
    setSuccess('')

    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  async function handleDelete(item) {
    const confirmed = window.confirm(
      `Yakin ingin menghapus sertifikat "${item.name}" beserta file-nya?`
    )

    if (!confirmed) return

    setError('')
    setSuccess('')

    const { error } = await supabase
      .from('certifications')
      .delete()
      .eq('id', item.id)

    if (error) {
      setError(error.message)
      return
    }

    await removeFiles('certification-images', [
      item.image_file_path,
    ])

    await removeFiles('certification-pdfs', [
      item.pdf_file_path,
    ])

    if (editingId === item.id) resetForm()

    setSuccess('Sertifikat berhasil dihapus.')
    await fetchCertifications()
  }

  return (
    <div className="min-h-screen bg-gray-100 dark:bg-gray-950 md:flex">
      <Sidebar />

      <main className="min-w-0 flex-1 p-6 md:p-8">
        <AdminHeader
          title="Certifications Management"
          description="Kelola sertifikat dan dokumen pendukung."
        />

        <div className="mt-6 mb-6">
          <h1 className="text-2xl font-bold text-gray-900">
            Certifications
          </h1>
          <p className="text-sm text-gray-500 mt-1">
            Kelola sertifikat yang ditampilkan pada portfolio.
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
            {editingId ? 'Edit Certification' : 'Add Certification'}
          </h2>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium mb-1">
                Certification Name *
              </label>
              <input
                name="name"
                value={form.name}
                onChange={handleChange}
                required
                className="w-full rounded-lg border border-gray-300 p-3"
                placeholder="MikroTik Certified Network Associate (MTCNA)"
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium mb-1">
                  Issuer
                </label>
                <input
                  name="issuer"
                  value={form.issuer}
                  onChange={handleChange}
                  className="w-full rounded-lg border border-gray-300 p-3"
                  placeholder="IDN"
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-1">
                  Credential ID
                </label>
                <input
                  name="credential_id"
                  value={form.credential_id}
                  onChange={handleChange}
                  className="w-full rounded-lg border border-gray-300 p-3"
                  placeholder="Nomor sertifikat (opsional)"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium mb-1">
                Credential URL
              </label>
              <input
                type="url"
                name="credential_url"
                value={form.credential_url}
                onChange={handleChange}
                className="w-full rounded-lg border border-gray-300 p-3"
                placeholder="https://..."
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium mb-1">
                  Issue Date
                </label>
                <input
                  type="date"
                  name="issue_date"
                  value={form.issue_date}
                  onChange={handleChange}
                  className="w-full rounded-lg border border-gray-300 p-3"
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-1">
                  Expiry Date
                </label>
                <input
                  type="date"
                  name="expiry_date"
                  value={form.expiry_date}
                  onChange={handleChange}
                  disabled={form.does_not_expire}
                  className="w-full rounded-lg border border-gray-300 p-3 disabled:bg-gray-100"
                />
              </div>
            </div>

            <label className="flex items-center gap-2 text-sm">
              <input
                type="checkbox"
                name="does_not_expire"
                checked={form.does_not_expire}
                onChange={handleChange}
              />
              This certification does not expire
            </label>

            <div>
              <label className="block text-sm font-medium mb-1">
                Description
              </label>
              <textarea
                name="description"
                value={form.description}
                onChange={handleChange}
                rows={3}
                className="w-full rounded-lg border border-gray-300 p-3"
                placeholder="Deskripsi atau keterangan sertifikat..."
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-1">
                Certificate Image
              </label>
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp"
                onChange={(e) => setImageFile(e.target.files?.[0] || null)}
                className="w-full rounded-lg border border-gray-300 p-3"
              />
              <p className="text-xs text-gray-500 mt-1">
                JPG, PNG, WebP. Maksimal 5 MB.
              </p>

              {form.image_file_path && (
                <div className="mt-3">
                  <p className="text-xs text-gray-500 mb-2">
                    Current image:
                  </p>
                  <a
                    href={getPublicUrl(
                      'certification-images',
                      form.image_file_path
                    )}
                    target="_blank"
                    rel="noreferrer"
                    className="text-sm text-blue-600 underline"
                  >
                    View current image
                  </a>
                </div>
              )}

              {imageFile && (
                <p className="text-sm text-green-700 mt-2">
                  File baru: {imageFile.name}
                </p>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium mb-1">
                Certificate PDF
              </label>
              <input
                type="file"
                accept="application/pdf"
                onChange={(e) => setPdfFile(e.target.files?.[0] || null)}
                className="w-full rounded-lg border border-gray-300 p-3"
              />
              <p className="text-xs text-gray-500 mt-1">
                PDF. Maksimal 10 MB.
              </p>

              {form.pdf_file_path && (
                <div className="mt-3">
                  <a
                    href={getPublicUrl(
                      'certification-pdfs',
                      form.pdf_file_path
                    )}
                    target="_blank"
                    rel="noreferrer"
                    className="text-sm text-blue-600 underline"
                  >
                    View current PDF
                  </a>
                </div>
              )}

              {pdfFile && (
                <p className="text-sm text-green-700 mt-2">
                  File baru: {pdfFile.name}
                </p>
              )}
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
                    ? 'Update Certification'
                    : 'Save Certification'}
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
            Certification List ({certifications.length})
          </h2>

          {loading ? (
            <p className="text-gray-500">Loading certifications...</p>
          ) : certifications.length === 0 ? (
            <p className="text-gray-500">
              Belum ada data sertifikat.
            </p>
          ) : (
            <div className="space-y-4">
              {certifications.map((item) => (
                <div
                  key={item.id}
                  className="border border-gray-200 rounded-lg p-4"
                >
                  <div className="flex flex-col md:flex-row md:justify-between gap-4">
                    <div className="min-w-0">
                      <h3 className="font-semibold text-gray-900">
                        {item.name}
                      </h3>

                      {item.issuer && (
                        <p className="text-sm text-gray-600">
                          {item.issuer}
                        </p>
                      )}

                      {item.credential_id && (
                        <p className="text-sm text-gray-500 mt-1">
                          Credential ID: {item.credential_id}
                        </p>
                      )}

                      <p className="text-sm text-gray-500 mt-1">
                        Issue: {item.issue_date || 'Not specified'}
                        {' — '}
                        {item.does_not_expire
                          ? 'Does not expire'
                          : item.expiry_date || 'Expiry not specified'}
                      </p>

                      <div className="flex flex-wrap gap-3 mt-3">
                        {item.image_file_path && (
                          <a
                            href={getPublicUrl(
                              'certification-images',
                              item.image_file_path
                            )}
                            target="_blank"
                            rel="noreferrer"
                            className="text-sm text-blue-600 underline"
                          >
                            View Image
                          </a>
                        )}

                        {item.pdf_file_path && (
                          <a
                            href={getPublicUrl(
                              'certification-pdfs',
                              item.pdf_file_path
                            )}
                            target="_blank"
                            rel="noreferrer"
                            className="text-sm text-blue-600 underline"
                          >
                            View PDF
                          </a>
                        )}

                        {item.credential_url && (
                          <a
                            href={item.credential_url}
                            target="_blank"
                            rel="noreferrer"
                            className="text-sm text-blue-600 underline"
                          >
                            Credential URL
                          </a>
                        )}
                      </div>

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
                        onClick={() => handleDelete(item)}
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
