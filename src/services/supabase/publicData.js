
import { supabase } from './client'

export async function getPublicData() {
  const [
    profileRes,
    aboutRes,
    categoriesRes,
    skillsRes,
    portfoliosRes,
    portfolioCategoriesRes,
    cvRes,
    educationsRes,
    experiencesRes,
    certificationsRes,
  ] = await Promise.all([
    supabase.from('profiles').select('*').eq('id', 1).maybeSingle(),
    supabase.from('about_me').select('*').eq('id', 1).maybeSingle(),
    supabase.from('skill_categories').select('*').order('sort_order'),
    supabase.from('skills').select('*').order('sort_order'),
    supabase.from('portfolios').select('*').eq('status', 'published').order('sort_order'),
    supabase.from('portfolio_categories').select('*').order('sort_order'),
    supabase.from('cv_documents').select('*').eq('is_active', true).maybeSingle(),
    supabase.from('educations').select('*').order('sort_order'),
    supabase.from('work_experiences').select('*').order('sort_order'),
    supabase.from('certifications').select('*').order('sort_order'),
  ])

  const results = [
    profileRes,
    aboutRes,
    categoriesRes,
    skillsRes,
    portfoliosRes,
    portfolioCategoriesRes,
    cvRes,
    educationsRes,
    experiencesRes,
    certificationsRes,
  ]

  const failed = results.find((result) => result.error)

  if (failed) throw failed.error

  const portfolios = portfoliosRes.data || []
  const projectIds = portfolios.map((project) => project.id)

  let images = []
  let files = []

  if (projectIds.length > 0) {
    const [imagesRes, filesRes] = await Promise.all([
      supabase
        .from('portfolio_images')
        .select('*')
        .in('portfolio_id', projectIds)
        .order('sort_order'),

      supabase
        .from('portfolio_files')
        .select('*')
        .in('portfolio_id', projectIds)
        .order('created_at', { ascending: false }),
    ])

    if (imagesRes.error) throw imagesRes.error
    if (filesRes.error) throw filesRes.error

    images = (imagesRes.data || []).map((image) => ({
      ...image,
      publicUrl: supabase.storage
        .from('portfolio-images')
        .getPublicUrl(image.storage_path).data.publicUrl,
    }))

    files = await Promise.all(
      (filesRes.data || []).map(async (file) => {
        const { data, error } = await supabase.storage
          .from('portfolio-files')
          .createSignedUrl(file.storage_path, 3600, {
            download: file.file_name,
          })

        return {
          ...file,
          downloadUrl: error ? null : data.signedUrl,
        }
      })
    )
  }

  let cv = cvRes.data || null

  if (cv) {
    const { data, error } = await supabase.storage
      .from('cv-files')
      .createSignedUrl(cv.file_path, 3600)

    cv = {
      ...cv,
      downloadUrl: error ? null : data.signedUrl,
    }
  }

  const certifications = (certificationsRes.data || []).map((item) => ({
    ...item,
    imageUrl: item.image_file_path
      ? supabase.storage
          .from('certification-images')
          .getPublicUrl(item.image_file_path).data.publicUrl
      : null,
    pdfUrl: item.pdf_file_path
      ? supabase.storage
          .from('certification-pdfs')
          .getPublicUrl(item.pdf_file_path).data.publicUrl
      : null,
  }))

  return {
    profile: profileRes.data || {},
    about: aboutRes.data?.description || '',
    skillCategories: categoriesRes.data || [],
    skills: skillsRes.data || [],
    portfolios,
    images,
    files,
    cv,
    portfolioCategories: portfolioCategoriesRes.data || [],
    educations: educationsRes.data || [],
    experiences: experiencesRes.data || [],
    certifications,
  }
}
