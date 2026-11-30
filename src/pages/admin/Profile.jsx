
import { useEffect, useState } from 'react'
import Sidebar from '../../components/admin/Sidebar'
import AdminHeader from '../../components/admin/AdminHeader'
import { supabase } from '../../services/supabase/client'

const initialProfile = {
  full_name: '',
  professional_title: '',
  headline: '',
  email: '',
  phone: '',
  location: '',
  github_url: '',
  linkedin_url: '',
  profile_image_path: '',
}

export default function Profile() {
  const [profile, setProfile] = useState(initialProfile)
  const [about, setAbout] = useState('')
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [uploadingImage, setUploadingImage] = useState(false)
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')

  const profileImageUrl = profile.profile_image_path
    ? supabase.storage
        .from('profile-images')
        .getPublicUrl(profile.profile_image_path).data.publicUrl
    : ''

  useEffect(() => {
    async function fetchProfile() {
      const [profileResult, aboutResult] = await Promise.all([
        supabase.from('profiles').select('*').eq('id', 1).maybeSingle(),
        supabase.from('about_me').select('*').eq('id', 1).maybeSingle(),
      ])

      if (profileResult.error || aboutResult.error) {
        setError(profileResult.error?.message || aboutResult.error?.message)
      } else {
        setProfile({
          ...initialProfile,
          ...(profileResult.data || {}),
        })
        setAbout(aboutResult.data?.description || '')
      }

      setLoading(false)
    }

    fetchProfile()
  }, [])

  function handleChange(e) {
    const { name, value } = e.target
    setProfile(prev => ({ ...prev, [name]: value }))
  }

  async function handleImageUpload(e) {
    const file = e.target.files?.[0]
    e.target.value = ''

    if (!file) return

    setError('')
    setMessage('')

    if (!file.type.startsWith('image/')) {
      setError('File harus berupa gambar.')
      return
    }

    if (file.size > 5 * 1024 * 1024) {
      setError('Ukuran foto maksimal 5 MB.')
      return
    }

    setUploadingImage(true)

    const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, '-')
    const path = `profile/${Date.now()}-${safeName}`

    try {
      const { error: uploadError } = await supabase.storage
        .from('profile-images')
        .upload(path, file, { contentType: file.type })

      if (uploadError) throw uploadError

      const { error: updateError } = await supabase
        .from('profiles')
        .upsert({
          id: 1,
          profile_image_path: path,
          updated_at: new Date().toISOString(),
        })

      if (updateError) {
        await supabase.storage.from('profile-images').remove([path])
        throw updateError
      }

      setProfile(prev => ({
        ...prev,
        profile_image_path: path,
      }))

      setMessage('Foto profil berhasil diunggah.')
    } catch (err) {
      setError(err.message || 'Gagal mengunggah foto.')
    } finally {
      setUploadingImage(false)
    }
  }

  async function handleSave(e) {
    e.preventDefault()
    setSaving(true)
    setMessage('')
    setError('')

    try {
      const [profileResult, aboutResult] = await Promise.all([
        supabase.from('profiles').upsert({
          ...profile,
          id: 1,
          updated_at: new Date().toISOString(),
        }),
        supabase.from('about_me').upsert({
          id: 1,
          description: about,
          updated_at: new Date().toISOString(),
        }),
      ])

      if (profileResult.error) throw profileResult.error
      if (aboutResult.error) throw aboutResult.error

      setMessage('Profile dan About Me berhasil disimpan.')
    } catch (err) {
      setError(err.message || 'Gagal menyimpan data.')
    } finally {
      setSaving(false)
    }
  }

  const fields = [
    ['full_name', 'Nama Lengkap'],
    ['professional_title', 'Jabatan Profesional'],
    ['headline', 'Headline'],
    ['email', 'Email'],
    ['phone', 'Nomor Telepon'],
    ['location', 'Lokasi'],
    ['github_url', 'URL GitHub'],
    ['linkedin_url', 'URL LinkedIn'],
  ]

  return (
    <div className="flex min-h-screen bg-slate-100 dark:bg-slate-950">
      <Sidebar />

      <main className="min-w-0 flex-1">
        <AdminHeader
          title="Profile & About"
          description="Kelola informasi profil dan deskripsi pribadi."
        />

        <div className="p-6">
          {loading ? (
            <p className="text-slate-500">Memuat data profil...</p>
          ) : (
            <form onSubmit={handleSave} className="space-y-6">

              <section className="rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
                <h2 className="mb-5 text-lg font-bold text-slate-900 dark:text-white">
                  Foto Profil
                </h2>

                <div className="flex flex-col gap-5 sm:flex-row sm:items-center">
                  {profileImageUrl ? (
                    <img
                      src={profileImageUrl}
                      alt="Foto profil"
                      className="h-28 w-28 rounded-full border border-slate-200 object-cover"
                    />
                  ) : (
                    <div className="flex h-28 w-28 items-center justify-center rounded-full bg-slate-100 text-sm text-slate-400 dark:bg-slate-800">
                      Belum ada foto
                    </div>
                  )}

                  <div>
                    <label className="inline-block cursor-pointer rounded-lg bg-blue-600 px-5 py-3 font-semibold text-white hover:bg-blue-700">
                      {uploadingImage ? 'Mengunggah...' : 'Pilih Foto'}
                      <input
                        type="file"
                        accept="image/*"
                        onChange={handleImageUpload}
                        disabled={uploadingImage}
                        className="hidden"
                      />
                    </label>

                    <p className="mt-2 text-xs text-slate-500">
                      Format gambar, maksimal 5 MB.
                    </p>
                  </div>
                </div>
              </section>

              <section className="rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
                <h2 className="mb-5 text-lg font-bold text-slate-900 dark:text-white">
                  Informasi Profil
                </h2>

                <div className="grid gap-5 md:grid-cols-2">
                  {fields.map(([name, label]) => (
                    <div key={name}>
                      <label className="mb-2 block text-sm font-medium text-slate-700 dark:text-slate-300">
                        {label}
                      </label>

                      <input
                        name={name}
                        value={profile[name] || ''}
                        onChange={handleChange}
                        className="w-full rounded-lg border border-slate-300 bg-transparent px-4 py-3 text-slate-900 outline-none focus:border-blue-500 dark:border-slate-700 dark:text-white"
                      />
                    </div>
                  ))}
                </div>
              </section>

              <section className="rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
                <h2 className="mb-5 text-lg font-bold text-slate-900 dark:text-white">
                  About Me
                </h2>

                <textarea
                  value={about}
                  onChange={e => setAbout(e.target.value)}
                  rows={7}
                  placeholder="Tuliskan deskripsi tentang diri kamu..."
                  className="w-full rounded-lg border border-slate-300 bg-transparent px-4 py-3 text-slate-900 outline-none focus:border-blue-500 dark:border-slate-700 dark:text-white"
                />
              </section>

              {error && (
                <p className="rounded-lg bg-red-50 p-4 text-sm text-red-600 dark:bg-red-950 dark:text-red-300">
                  {error}
                </p>
              )}

              {message && (
                <p className="rounded-lg bg-green-50 p-4 text-sm text-green-700 dark:bg-green-950 dark:text-green-300">
                  {message}
                </p>
              )}

              <button
                type="submit"
                disabled={saving || uploadingImage}
                className="rounded-lg bg-blue-600 px-6 py-3 font-semibold text-white hover:bg-blue-700 disabled:opacity-60"
              >
                {saving ? 'Menyimpan...' : 'Simpan Perubahan'}
              </button>
            </form>
          )}
        </div>
      </main>
    </div>
  )
}
