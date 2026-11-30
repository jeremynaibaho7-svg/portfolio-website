
import { useEffect, useState } from 'react'
import { supabase } from '../../services/supabase/client'
import Sidebar from '../../components/admin/Sidebar'
import AdminHeader from '../../components/admin/AdminHeader'

export default function Skills() {
  const [categories, setCategories] = useState([])
  const [skills, setSkills] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [categoryName, setCategoryName] = useState('')
  const [savingCategory, setSavingCategory] = useState(false)  
  const [skillName, setSkillName] = useState('')
  const [selectedCategory, setSelectedCategory] = useState('')
  const [savingSkill, setSavingSkill] = useState(false)


  async function fetchSkills() {
    setLoading(true)
    setError('')

    const [categoryResult, skillResult] = await Promise.all([
      supabase
        .from('skill_categories')
        .select('*')
        .order('sort_order', { ascending: true }),

      supabase
        .from('skills')
        .select('*')
        .order('sort_order', { ascending: true }),
    ])

    if (categoryResult.error || skillResult.error) {
      setError(
        categoryResult.error?.message ||
        skillResult.error?.message
      )
    } else {
      setCategories(categoryResult.data || [])
      setSkills(skillResult.data || [])
    }

    setLoading(false)
  }

  useEffect(() => {
    fetchSkills()
  }, [])
  async function addCategory(e) {
  e.preventDefault()

  if (!categoryName.trim()) return

  setSavingCategory(true)
  setError('')

  const { error } = await supabase
    .from('skill_categories')
    .insert({
      name: categoryName.trim(),
      sort_order: categories.length + 1,
    })

  if (error) {
    setError(error.message)
  } else {
    setCategoryName('')
    await fetchSkills()
  }

  setSavingCategory(false)
}


async function addSkill(e) {
  e.preventDefault()

  if (!skillName.trim() || !selectedCategory) {
    setError('Nama skill dan kategori wajib dipilih.')
    return
  }

  setSavingSkill(true)
  setError('')

  const { error } = await supabase
    .from('skills')
    .insert({
      name: skillName.trim(),
      category_id: selectedCategory,
      sort_order: skills.length + 1,
    })

  if (error) {
    setError(error.message)
  } else {
    setSkillName('')
    await fetchSkills()
  }

  setSavingSkill(false)
}

async function deleteSkill(id) {
  const confirmed = window.confirm(
    'Yakin ingin menghapus skill ini?'
  )

  if (!confirmed) return

  setError('')

  const { error } = await supabase
    .from('skills')
    .delete()
    .eq('id', id)

  if (error) {
    setError(error.message)
  } else {
    await fetchSkills()
  }
}

async function deleteCategory(id) {
  const confirmed = window.confirm(
    'Yakin ingin menghapus kategori ini? Skill di dalamnya tidak akan ikut terhapus, tetapi menjadi tanpa kategori.'
  )

  if (!confirmed) return

  setError('')

  const { error } = await supabase
    .from('skill_categories')
    .delete()
    .eq('id', id)

  if (error) {
    setError(error.message)
  } else {
    await fetchSkills()
  }
}

async function editCategory(id, currentName) {
  const newName = window.prompt(
    'Masukkan nama kategori baru:',
    currentName
  )

  if (newName === null || !newName.trim()) return

  setError('')

  const { error } = await supabase
    .from('skill_categories')
    .update({ name: newName.trim() })
    .eq('id', id)

  if (error) {
    setError(error.message)
  } else {
    await fetchSkills()
  }
}

async function editSkill(id, currentName) {
  const newName = window.prompt(
    'Masukkan nama skill baru:',
    currentName
  )

  if (newName === null || !newName.trim()) return

  setError('')

  const { error } = await supabase
    .from('skills')
    .update({ name: newName.trim() })
    .eq('id', id)

  if (error) {
    setError(error.message)
  } else {
    await fetchSkills()
  }
}

async function addCategory(e) {
  e.preventDefault()

  if (!categoryName.trim()) return

  setSavingCategory(true)
  setError('')

  const { error } = await supabase
    .from('skill_categories')
    .insert({
      name: categoryName.trim(),
      sort_order: categories.length + 1,
    })

  if (error) {
    setError(error.message)
  } else {
    setCategoryName('')
    await fetchSkills()
  }

  setSavingCategory(false)
}


  return (
    <div className="min-h-screen bg-gray-100 dark:bg-gray-950 md:flex">
      <Sidebar />

      <main className="min-w-0 flex-1 p-6 md:p-8">
        <AdminHeader
          title="Skills Management"
          description="Kelola kategori dan kemampuan profesional."
        />

        {error && (
          <div className="mt-6 rounded-lg bg-red-100 p-4 text-red-700">
            {error}
          </div>
        )}

        <div className="mt-8 grid gap-5 sm:grid-cols-2">
          <div className="rounded-xl bg-white p-5 shadow-sm dark:bg-gray-900">
            <p className="text-sm text-gray-500">Total Kategori</p>
            <h2 className="mt-2 text-3xl font-bold">{categories.length}</h2>
          </div>

          <div className="rounded-xl bg-white p-5 shadow-sm dark:bg-gray-900">
            <p className="text-sm text-gray-500">Total Skills</p>
            <h2 className="mt-2 text-3xl font-bold">{skills.length}</h2>
          </div>
        </div>


<section className="mt-8 rounded-xl bg-white p-6 shadow-sm dark:bg-gray-900">
  <h2 className="mb-4 text-lg font-semibold">
    Tambah Kategori Skill
  </h2>

  <form onSubmit={addCategory} className="flex flex-col gap-3 sm:flex-row">
    <input
      type="text"
      value={categoryName}
      onChange={(e) => setCategoryName(e.target.value)}
      placeholder="Contoh: Networking"
      className="flex-1 rounded-lg border border-gray-300 bg-transparent px-4 py-3 outline-none focus:border-blue-500"
      required
    />

    <button
      type="submit"
      disabled={savingCategory}
      className="rounded-lg bg-blue-600 px-5 py-3 font-medium text-white hover:bg-blue-700 disabled:opacity-50"
    >
      {savingCategory ? 'Menyimpan...' : 'Tambah Kategori'}
    </button>
  </form>
</section>

<section className="mt-6 rounded-xl bg-white p-6 shadow-sm dark:bg-gray-900">
  <h2 className="mb-4 text-lg font-semibold">
    Tambah Skill
  </h2>

  <form onSubmit={addSkill} className="space-y-4">
    <input
      type="text"
      value={skillName}
      onChange={(e) => setSkillName(e.target.value)}
      placeholder="Contoh: MikroTik RouterOS"
      className="w-full rounded-lg border border-gray-300 bg-transparent px-4 py-3 outline-none focus:border-blue-500"
      required
    />

    <select
      value={selectedCategory}
      onChange={(e) => setSelectedCategory(e.target.value)}
      className="w-full rounded-lg border border-gray-300 bg-transparent px-4 py-3"
      required
    >
      <option value="">Pilih kategori</option>
      {categories.map((category) => (
        <option key={category.id} value={category.id}>
          {category.name}
        </option>
      ))}
    </select>

    <button
      type="submit"
      disabled={savingSkill || categories.length === 0}
      className="rounded-lg bg-blue-600 px-5 py-3 font-medium text-white hover:bg-blue-700 disabled:opacity-50"
    >
      {savingSkill ? 'Menyimpan...' : 'Tambah Skill'}
    </button>
  </form>
</section>



        <section className="mt-8 rounded-xl bg-white p-6 shadow-sm dark:bg-gray-900">
          <h2 className="mb-5 text-lg font-semibold">Daftar Skills</h2>

          {loading ? (
            <p className="text-gray-500">Memuat data...</p>
          ) : categories.length === 0 ? (
            <p className="text-gray-500">
              Belum ada kategori skill.
            </p>
          ) : (
            <div className="space-y-6">
              {categories.map((category) => (
                <div key={category.id}>
                 <div className="mb-3 flex items-center justify-between">
  <h3 className="font-semibold text-blue-600">
    {category.name}
  </h3>

  <div className="flex gap-3">
    <button
      onClick={() => editCategory(category.id, category.name)}
      className="text-sm text-blue-600 hover:text-blue-800"
    >
      Edit
    </button>

    <button
      onClick={() => deleteCategory(category.id)}
      className="text-sm text-red-600 hover:text-red-800"
    >
      Hapus
    </button>
  </div>
</div>

                  <div className="flex flex-wrap gap-2">
                    {skills
                      .filter((skill) => skill.category_id === category.id)
                      .map((skill) => (

<div
  key={skill.id}
  className="flex items-center gap-2 rounded-lg bg-gray-100 px-3 py-2 text-sm dark:bg-gray-800"
>
  <span>{skill.name}</span>

  <button
    onClick={() => editSkill(skill.id, skill.name)}
    className="font-semibold text-blue-600 hover:text-blue-800"
    title="Edit skill"
  >
    Edit
  </button>

  <button
    onClick={() => deleteSkill(skill.id)}
    className="font-bold text-red-600 hover:text-red-800"
    title="Hapus skill"
  >
    ×
  </button>
</div>
                      ))}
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

