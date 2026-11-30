
import { useEffect, useState } from 'react'
import { supabase } from '../../services/supabase/client'
import Sidebar from '../../components/admin/Sidebar'
import AdminHeader from '../../components/admin/AdminHeader'

export default function Media() {
  const [projects, setProjects] = useState([])
  const [images, setImages] = useState([])
  const [files, setFiles] = useState([])
  const [selectedProject, setSelectedProject] = useState('')
  const [imageFile, setImageFile] = useState(null)
  const [documentFile, setDocumentFile] = useState(null)
  const [loading, setLoading] = useState(true)
  const [uploading, setUploading] = useState(false)
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')

  useEffect(() => {
    fetchData()
  }, [])

  async function fetchData() {
    setLoading(true)
    setError('')

    const [projectRes, imageRes, fileRes] = await Promise.all([
      supabase.from('portfolios').select('id, title').order('created_at', { ascending: false }),
      supabase.from('portfolio_images').select('*').order('sort_order'),
      supabase.from('portfolio_files').select('*').order('created_at', { ascending: false })
    ])

    if (projectRes.error || imageRes.error || fileRes.error) {
      setError(
        projectRes.error?.message ||
        imageRes.error?.message ||
        fileRes.error?.message
      )
    } else {
      setProjects(projectRes.data || [])
      setImages(imageRes.data || [])
      setFiles(fileRes.data || [])
    }

    setLoading(false)
  }

  function safeFileName(name) {
    return name.replace(/[^a-zA-Z0-9._-]/g, '-')
  }

  async function uploadImage(e) {
    e.preventDefault()
    setError('')
    setMessage('')

    if (!selectedProject || !imageFile) {
      setError('Pilih proyek dan gambar terlebih dahulu.')
      return
    }

    if (!imageFile.type.startsWith('image/')) {
      setError('File harus berupa gambar.')
      return
    }

    if (imageFile.size > 5 * 1024 * 1024) {
      setError('Ukuran gambar maksimal 5 MB.')
      return
    }

    setUploading(true)

    const path = `${selectedProject}/${Date.now()}-${safeFileName(imageFile.name)}`

    const { error: uploadError } = await supabase.storage
      .from('portfolio-images')
      .upload(path, imageFile, { contentType: imageFile.type })

    if (uploadError) {
      setError(uploadError.message)
      setUploading(false)
      return
    }

    const { error: insertError } = await supabase
      .from('portfolio_images')
      .insert({
        portfolio_id: selectedProject,
        storage_path: path,
        alt_text: imageFile.name,
        sort_order: images.length
      })

    if (insertError) {
      await supabase.storage.from('portfolio-images').remove([path])
      setError(insertError.message)
    } else {
      setMessage('Gambar berhasil diunggah.')
      setImageFile(null)
      e.target.reset()
      await fetchData()
    }

    setUploading(false)
  }

  async function uploadDocument(e) {
    e.preventDefault()
    setError('')
    setMessage('')

    if (!selectedProject || !documentFile) {
      setError('Pilih proyek dan file terlebih dahulu.')
      return
    }

    if (documentFile.size > 20 * 1024 * 1024) {
      setError('Ukuran file maksimal 20 MB.')
      return
    }

    const extension = documentFile.name.split('.').pop().toLowerCase()
    const allowed = ['pdf', 'zip', 'rar']

    if (!allowed.includes(extension)) {
      setError('Format file hanya boleh PDF, ZIP, atau RAR.')
      return
    }

    setUploading(true)

    const path = `${selectedProject}/${Date.now()}-${safeFileName(documentFile.name)}`

    const { error: uploadError } = await supabase.storage
      .from('portfolio-files')
      .upload(path, documentFile, {
        contentType: documentFile.type || 'application/octet-stream'
      })

    if (uploadError) {
      setError(uploadError.message)
      setUploading(false)
      return
    }

    const { error: insertError } = await supabase
      .from('portfolio_files')
      .insert({
        portfolio_id: selectedProject,
        file_name: documentFile.name,
        storage_path: path,
        file_type: extension,
        file_size: documentFile.size
      })

    if (insertError) {
      await supabase.storage.from('portfolio-files').remove([path])
      setError(insertError.message)
    } else {
      setMessage('Dokumen berhasil diunggah.')
      setDocumentFile(null)
      e.target.reset()
      await fetchData()
    }

    setUploading(false)
  }

  async function deleteImage(item) {
    if (!window.confirm('Hapus gambar ini?')) return

    const { error: storageError } = await supabase.storage
      .from('portfolio-images')
      .remove([item.storage_path])

    if (storageError) {
      setError(storageError.message)
      return
    }

    const { error: dbError } = await supabase
      .from('portfolio_images')
      .delete()
      .eq('id', item.id)

    if (dbError) {
      setError(dbError.message)
      return
    }

    setMessage('Gambar berhasil dihapus.')
    fetchData()
  }

  async function deleteDocument(item) {
    if (!window.confirm('Hapus dokumen ini?')) return

    const { error: storageError } = await supabase.storage
      .from('portfolio-files')
      .remove([item.storage_path])

    if (storageError) {
      setError(storageError.message)
      return
    }

    const { error: dbError } = await supabase
      .from('portfolio_files')
      .delete()
      .eq('id', item.id)

    if (dbError) {
      setError(dbError.message)
      return
    }

    setMessage('Dokumen berhasil dihapus.')
    fetchData()
  }

  async function downloadDocument(item) {
    const { data, error } = await supabase.storage
      .from('portfolio-files')
      .createSignedUrl(item.storage_path, 60, { download: item.file_name })

    if (error) {
      setError(error.message)
      return
    }

    window.open(data.signedUrl, '_blank')
  }

  function getProjectTitle(id) {
    return projects.find(project => project.id === id)?.title || 'Proyek tidak ditemukan'
  }

  function formatSize(bytes) {
    if (!bytes) return '0 KB'
    return bytes >= 1024 * 1024
      ? `${(bytes / (1024 * 1024)).toFixed(2)} MB`
      : `${(bytes / 1024).toFixed(1)} KB`
  }

  return (
    <div className="min-h-screen bg-slate-50 md:flex">
      <Sidebar />

      <main className="min-w-0 flex-1 p-5 md:p-8">
        <AdminHeader
          title="Media & Files"
          description="Kelola gambar dan dokumen pendukung proyek."
        />

        {error && (
          <div className="mt-5 rounded-xl bg-red-50 p-4 text-sm text-red-700">
            {error}
          </div>
        )}

        {message && (
          <div className="mt-5 rounded-xl bg-green-50 p-4 text-sm text-green-700">
            {message}
          </div>
        )}

        <section className="mt-8 rounded-2xl border border-slate-200 bg-white p-5">
          <h2 className="text-lg font-bold text-slate-800">Pilih Proyek</h2>
          <p className="mt-1 text-sm text-slate-500">
            Pilih proyek tujuan sebelum mengunggah file.
          </p>

          <select
            value={selectedProject}
            onChange={e => setSelectedProject(e.target.value)}
            className="mt-4 w-full rounded-xl border border-slate-200 p-3 outline-none focus:border-blue-500"
          >
            <option value="">-- Pilih Proyek --</option>
            {projects.map(project => (
              <option key={project.id} value={project.id}>
                {project.title}
              </option>
            ))}
          </select>
        </section>

        <div className="mt-6 grid gap-6 lg:grid-cols-2">
          <section className="rounded-2xl border border-slate-200 bg-white p-5">
            <h2 className="text-lg font-bold text-slate-800">Upload Gambar</h2>
            <p className="mt-1 text-sm text-slate-500">
              Format gambar, maksimal 5 MB.
            </p>

            <form onSubmit={uploadImage} className="mt-5 space-y-4">
              <input
                type="file"
                accept="image/*"
                onChange={e => setImageFile(e.target.files[0] || null)}
                className="w-full rounded-xl border border-slate-200 p-3 text-sm"
              />

              <button
                type="submit"
                disabled={uploading}
                className="rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-50"
              >
                {uploading ? 'Mengunggah...' : 'Upload Gambar'}
              </button>
            </form>
          </section>

          <section className="rounded-2xl border border-slate-200 bg-white p-5">
            <h2 className="text-lg font-bold text-slate-800">Upload Dokumen</h2>
            <p className="mt-1 text-sm text-slate-500">
              Format PDF, ZIP, atau RAR. Maksimal 20 MB.
            </p>

            <form onSubmit={uploadDocument} className="mt-5 space-y-4">
              <input
                type="file"
                accept=".pdf,.zip,.rar"
                onChange={e => setDocumentFile(e.target.files[0] || null)}
                className="w-full rounded-xl border border-slate-200 p-3 text-sm"
              />

              <button
                type="submit"
                disabled={uploading}
                className="rounded-xl bg-slate-800 px-5 py-3 text-sm font-semibold text-white hover:bg-slate-700 disabled:opacity-50"
              >
                {uploading ? 'Mengunggah...' : 'Upload Dokumen'}
              </button>
            </form>
          </section>
        </div>

        <section className="mt-8 rounded-2xl border border-slate-200 bg-white p-5">
          <h2 className="text-lg font-bold text-slate-800">
            Gambar Proyek ({images.length})
          </h2>

          {loading ? (
            <p className="mt-5 text-sm text-slate-500">Memuat gambar...</p>
          ) : images.length === 0 ? (
            <p className="mt-5 text-sm text-slate-500">Belum ada gambar.</p>
          ) : (
            <div className="mt-5 grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4">
              {images.map(item => {
                const { data } = supabase.storage
                  .from('portfolio-images')
                  .getPublicUrl(item.storage_path)

                return (
                  <div key={item.id} className="overflow-hidden rounded-xl border border-slate-200">
                    <img
                      src={data.publicUrl}
                      alt={item.alt_text || 'Project image'}
                      className="h-36 w-full object-cover"
                    />
                    <div className="p-3">
                      <p className="truncate text-xs font-semibold text-slate-700">
                        {getProjectTitle(item.portfolio_id)}
                      </p>
                      <button
                        onClick={() => deleteImage(item)}
                        className="mt-3 text-xs font-semibold text-red-600 hover:text-red-800"
                      >
                        Hapus gambar
                      </button>
                    </div>
                  </div>
                )
              })}
            </div>
          )}
        </section>

        <section className="mt-6 rounded-2xl border border-slate-200 bg-white p-5">
          <h2 className="text-lg font-bold text-slate-800">
            Dokumen Proyek ({files.length})
          </h2>

          {loading ? (
            <p className="mt-5 text-sm text-slate-500">Memuat dokumen...</p>
          ) : files.length === 0 ? (
            <p className="mt-5 text-sm text-slate-500">Belum ada dokumen.</p>
          ) : (
            <div className="mt-5 space-y-3">
              {files.map(item => (
                <div
                  key={item.id}
                  className="flex flex-col justify-between gap-3 rounded-xl border border-slate-200 p-4 sm:flex-row sm:items-center"
                >
                  <div className="min-w-0">
                    <p className="truncate font-semibold text-slate-800">
                      {item.file_name}
                    </p>
                    <p className="mt-1 text-xs text-slate-500">
                      {getProjectTitle(item.portfolio_id)} · {formatSize(item.file_size)}
                    </p>
                  </div>

                  <div className="flex shrink-0 gap-3">
                    <button
                      onClick={() => downloadDocument(item)}
                      className="text-sm font-semibold text-blue-600 hover:text-blue-800"
                    >
                      Unduh
                    </button>
                    <button
                      onClick={() => deleteDocument(item)}
                      className="text-sm font-semibold text-red-600 hover:text-red-800"
                    >
                      Hapus
                    </button>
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
