
import { useEffect, useState } from 'react'
import { supabase } from '../../services/supabase/client'
import Sidebar from '../../components/admin/Sidebar'
import AdminHeader from '../../components/admin/AdminHeader'

export default function CV() {
  const [documents, setDocuments] = useState([])
  const [title, setTitle] = useState('')
  const [file, setFile] = useState(null)
  const [loading, setLoading] = useState(true)
  const [uploading, setUploading] = useState(false)
  const [error, setError] = useState('')

  async function fetchDocuments() {
    setLoading(true)
    setError('')

    const { data, error } = await supabase
      .from('cv_documents')
      .select('*')
      .order('created_at', { ascending: false })

    if (error) {
      setError(error.message)
    } else {
      setDocuments(data || [])
    }

    setLoading(false)
  }

  useEffect(() => {
    fetchDocuments()
  }, [])

  async function uploadCV(e) {
    e.preventDefault()

    if (!file) {
      setError('Pilih file PDF terlebih dahulu.')
      return
    }

    if (file.type !== 'application/pdf') {
      setError('File harus berformat PDF.')
      return
    }

    if (file.size > 5 * 1024 * 1024) {
      setError('Ukuran file maksimal 5 MB.')
      return
    }

    setUploading(true)
    setError('')

    const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, '-')
    const filePath = `${Date.now()}-${safeName}`

    const { error: uploadError } = await supabase.storage
      .from('cv-files')
      .upload(filePath, file, {
        contentType: 'application/pdf',
        upsert: false,
      })

    if (uploadError) {
      setError(uploadError.message)
      setUploading(false)
      return
    }

    const isFirstCV = documents.length === 0

    const { error: insertError } = await supabase
      .from('cv_documents')
      .insert({
        title: title.trim() || file.name,
        file_path: filePath,
        is_active: isFirstCV,
      })

    if (insertError) {
      await supabase.storage.from('cv-files').remove([filePath])
      setError(insertError.message)
    } else {
      setTitle('')
      setFile(null)
      e.target.reset()
      await fetchDocuments()
    }

    setUploading(false)
  }

  async function activateCV(id) {
    setError('')

    const { error: deactivateError } = await supabase
      .from('cv_documents')
      .update({ is_active: false })
      .eq('is_active', true)

    if (deactivateError) {
      setError(deactivateError.message)
      return
    }

    const { error: activateError } = await supabase
      .from('cv_documents')
      .update({ is_active: true })
      .eq('id', id)

    if (activateError) {
      setError(activateError.message)
    }

    await fetchDocuments()
  }

  async function downloadCV(filePath) {
    setError('')

    const { data, error } = await supabase.storage
      .from('cv-files')
      .createSignedUrl(filePath, 60, { download: true })

    if (error) {
      setError(error.message)
      return
    }

    window.location.href = data.signedUrl
  }

  async function deleteCV(document) {
    const confirmed = window.confirm(
      `Yakin ingin menghapus CV "${document.title}"?`
    )

    if (!confirmed) return

    setError('')

    const { error: storageError } = await supabase.storage
      .from('cv-files')
      .remove([document.file_path])

    if (storageError) {
      setError(storageError.message)
      return
    }

    const { error: deleteError } = await supabase
      .from('cv_documents')
      .delete()
      .eq('id', document.id)

    if (deleteError) {
      setError(deleteError.message)
    }

    await fetchDocuments()
  }

  return (
    <div className="min-h-screen bg-gray-100 dark:bg-gray-950 md:flex">
      <Sidebar />

      <main className="min-w-0 flex-1 p-6 md:p-8">
        <AdminHeader
          title="CV Management"
          description="Upload dan kelola dokumen CV."
        />

        {error && (
          <div className="mt-6 rounded-lg bg-red-100 p-4 text-red-700">
            {error}
          </div>
        )}

        <section className="mt-8 rounded-xl bg-white p-6 shadow-sm dark:bg-gray-900">
          <h2 className="mb-4 text-lg font-semibold">Upload CV Baru</h2>

          <form onSubmit={uploadCV} className="space-y-4">
            <div>
              <label className="mb-2 block text-sm font-medium">
                Judul CV
              </label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Contoh: CV IT Support 2026"
                className="w-full rounded-lg border border-gray-300 bg-transparent px-4 py-3"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium">
                File PDF (maksimal 5 MB)
              </label>
              <input
                type="file"
                accept="application/pdf,.pdf"
                onChange={(e) => setFile(e.target.files?.[0] || null)}
                className="w-full rounded-lg border border-gray-300 p-3"
                required
              />
            </div>

            <button
              type="submit"
              disabled={uploading}
              className="rounded-lg bg-blue-600 px-5 py-3 font-medium text-white hover:bg-blue-700 disabled:opacity-50"
            >
              {uploading ? 'Mengunggah...' : 'Upload CV'}
            </button>
          </form>
        </section>

        <section className="mt-6 rounded-xl bg-white p-6 shadow-sm dark:bg-gray-900">
          <h2 className="mb-4 text-lg font-semibold">Daftar CV</h2>

          {loading ? (
            <p>Memuat data...</p>
          ) : documents.length === 0 ? (
            <p className="text-gray-500">Belum ada CV yang diunggah.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b dark:border-gray-700">
                    <th className="py-3 pr-4">Judul</th>
                    <th className="py-3 pr-4">Status</th>
                    <th className="py-3 pr-4">Tanggal</th>
                    <th className="py-3">Aksi</th>
                  </tr>
                </thead>

                <tbody>
                  {documents.map((document) => (
                    <tr
                      key={document.id}
                      className="border-b dark:border-gray-800"
                    >
                      <td className="py-4 pr-4 font-medium">
                        {document.title}
                      </td>

                      <td className="py-4 pr-4">
                        {document.is_active ? (
                          <span className="text-green-600">Aktif</span>
                        ) : (
                          <span className="text-gray-500">Nonaktif</span>
                        )}
                      </td>

                      <td className="py-4 pr-4">
                        {new Date(document.created_at).toLocaleDateString('id-ID')}
                      </td>

                      <td className="py-4">
                        <div className="flex flex-wrap gap-3">
                          <button
                            onClick={() => downloadCV(document.file_path)}
                            className="text-blue-600 hover:underline"
                          >
                            Unduh
                          </button>

                          {!document.is_active && (
                            <button
                              onClick={() => activateCV(document.id)}
                              className="text-green-600 hover:underline"
                            >
                              Aktifkan
                            </button>
                          )}

                          <button
                            onClick={() => deleteCV(document)}
                            className="text-red-600 hover:underline"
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
