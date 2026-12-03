import { useState, useEffect } from 'react'
import { supabase } from './services/supabase/client'
import { getPublicData } from './services/supabase/publicData'
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'

import {
  Menu,
  X,
  Moon,
  Sun,
  ArrowUpRight,
  ArrowRight,
  ArrowUp,
  Download,
  Mail,
  Phone,
  MapPin,
  Code2,
  Network,
  Monitor,
  Server,
  ShieldCheck,
  BriefcaseBusiness,
  GraduationCap,
  ExternalLink,
  ChevronRight,
 Layers3,
  Award,
} from 'lucide-react'

// Icon mappings only. All project and skill content comes from Supabase/Admin.
const projectCategoryIcons = [
  { category: 'Networking', icon: Network },
  { category: 'Application Support', icon: Monitor },
  { category: 'IT Support', icon: Layers3 },
]

const skillCategoryIcons = [
  { category: 'Networking', icon: Network },
  { category: 'IT Support', icon: Monitor },
  { category: 'System Administration', icon: Server },
  { category: 'Monitoring & Security', icon: ShieldCheck },
  { category: 'Programming & Tools', icon: Code2 },
]

const navigation = [
  ['Home', 'home'],
  ['About', 'about'],
  ['CV', 'cv'],
  ['Skills', 'skills'],
  ['Portfolio', 'portfolio'],
  ['Certifications', 'certifications'],
  ['Contact', 'contact'],
]


function Navbar({ dark, setDark }) {
  const [menuOpen, setMenuOpen] = useState(false)
  const [activeSection, setActiveSection] = useState('home')
  const shouldReduceMotion = useReducedMotion()

  useEffect(() => {
    const sections = navigation
      .map(([, id]) => document.getElementById(id))
      .filter(Boolean)

    if (!sections.length) return undefined

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio)

        if (visible[0]) setActiveSection(visible[0].target.id)
      },
      {
        rootMargin: '-25% 0px -55% 0px',
        threshold: [0.05, 0.2, 0.4, 0.6],
      }
    )

    sections.forEach((section) => observer.observe(section))
    return () => observer.disconnect()
  }, [])

  const closeMenu = () => setMenuOpen(false)

  const navLinkClass = (id) =>
    `relative rounded-full px-3.5 py-2 text-[13px] font-semibold transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 ${
      activeSection === id
        ? dark
          ? 'bg-blue-500/15 text-blue-300'
          : 'bg-blue-50 text-blue-700'
        : dark
          ? 'text-slate-400 hover:bg-white/[0.06] hover:text-white'
          : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
    }`

  return (
    <header className={`fixed inset-x-0 top-0 z-50 border-b backdrop-blur-2xl transition-colors duration-300 ${
      dark
        ? 'border-white/[0.08] bg-[#080e1b]/85 text-white'
        : 'border-slate-200/80 bg-white/85 text-slate-900'
    }`}>
      <nav aria-label="Main navigation" className="mx-auto flex h-[72px] max-w-7xl items-center justify-between px-5 md:px-8">
        <a href="#home" onClick={closeMenu} className="group flex items-center gap-2.5">
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-blue-500 to-indigo-600 text-sm font-extrabold text-white shadow-lg shadow-blue-600/25 transition duration-300 group-hover:-rotate-3 group-hover:scale-105">
            JFN
          </span>
          <span className="text-lg font-bold tracking-tight">
            Portfolio<span className="text-blue-500">.</span>
          </span>
        </a>

        <div className="hidden items-center gap-1 md:flex">
          {navigation.map(([label, id]) => (
            <a key={id} href={`#${id}`} aria-current={activeSection === id ? 'page' : undefined} className={navLinkClass(id)}>
              {label}
            </a>
          ))}
        </div>

        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={() => setDark(!dark)}
            aria-label={dark ? 'Switch to light theme' : 'Switch to dark theme'}
            className={`flex h-10 w-10 items-center justify-center rounded-full border transition-all duration-300 hover:-translate-y-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 ${
              dark
                ? 'border-white/10 bg-white/[0.04] text-amber-300 hover:bg-white/10'
                : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-100'
            }`}
          >
            <motion.span key={dark ? 'sun' : 'moon'} initial={shouldReduceMotion ? false : { rotate: -35, opacity: 0 }} animate={{ rotate: 0, opacity: 1 }} transition={{ duration: 0.25 }}>
              {dark ? <Sun size={18} /> : <Moon size={18} />}
            </motion.span>
          </button>

          <a href="#contact" className="hidden items-center gap-2 rounded-full bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white shadow-lg shadow-blue-600/20 transition duration-300 hover:-translate-y-0.5 hover:bg-blue-500 hover:shadow-blue-600/30 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-400 focus-visible:ring-offset-2 sm:inline-flex">
            Let's Talk <ArrowUpRight size={16} />
          </a>

          <button
            type="button"
            onClick={() => setMenuOpen((open) => !open)}
            aria-label={menuOpen ? 'Close navigation' : 'Open navigation'}
            aria-expanded={menuOpen}
            aria-controls="mobile-navigation"
            className={`flex h-10 w-10 items-center justify-center rounded-xl transition md:hidden focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 ${dark ? 'hover:bg-white/10' : 'hover:bg-slate-100'}`}
          >
            {menuOpen ? <X size={22} /> : <Menu size={22} />}
          </button>
        </div>
      </nav>

      <AnimatePresence initial={false}>
        {menuOpen && (
          <motion.div
            id="mobile-navigation"
            initial={shouldReduceMotion ? false : { opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={shouldReduceMotion ? undefined : { opacity: 0, height: 0 }}
            transition={{ duration: 0.22, ease: 'easeOut' }}
            className={`overflow-hidden border-t shadow-xl md:hidden ${dark ? 'border-white/10 bg-[#0b1120]' : 'border-slate-200 bg-white'}`}
          >
            <div className="space-y-1 px-5 py-4">
              {navigation.map(([label, id]) => (
                <a key={id} href={`#${id}`} onClick={closeMenu} aria-current={activeSection === id ? 'page' : undefined} className={`block rounded-xl px-4 py-3 text-sm font-semibold transition ${activeSection === id ? (dark ? 'bg-blue-500/15 text-blue-300' : 'bg-blue-50 text-blue-700') : (dark ? 'text-slate-300 hover:bg-white/[0.06] hover:text-white' : 'text-slate-700 hover:bg-slate-100')}`}>
                  {label}
                </a>
              ))}
              <a href="#contact" onClick={closeMenu} className="mt-3 flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-4 py-3 text-sm font-semibold text-white transition hover:bg-blue-500">
                Let's Talk <ArrowUpRight size={16} />
              </a>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  )
}

function SectionHeading({ eyebrow, title, description, dark }) {
  return (
    <ScrollReveal>
    <div className="mb-12 max-w-2xl">
      <div className="mb-4 inline-flex items-center gap-3">
        <span className="h-px w-8 bg-blue-500" />
        <p className="text-[11px] font-bold uppercase tracking-[0.24em] text-blue-500">
          {eyebrow}
        </p>
      </div>
      <h2 className={`text-3xl font-extrabold leading-tight tracking-tight sm:text-4xl md:text-[2.65rem] ${dark ? 'text-white' : 'text-slate-900'}`}>
        {title}
      </h2>
      <p className={`mt-4 max-w-xl text-sm leading-7 md:text-base ${dark ? 'text-slate-400' : 'text-slate-600'}`}>
        {description}
      </p>
    </div>
    </ScrollReveal>
  )
}

function ScrollReveal({ children, delay = 0, className = '' }) {
  const shouldReduceMotion = useReducedMotion()

  return (
    <motion.div
      className={className}
      initial={shouldReduceMotion ? false : { opacity: 0, y: 26 }}
      whileInView={shouldReduceMotion ? undefined : { opacity: 1, y: 0 }}
      viewport={{ once: false, amount: 0.12 }}
      transition={{ duration: 0.58, delay, ease: [0.22, 1, 0.36, 1] }}
    >
      {children}
    </motion.div>
  )
}




function Hero({ dark, profile, skillCategories = [] }) {
  const shouldReduceMotion = useReducedMotion()

  const name = profile?.full_name || 'Jeremy Felix Naibaho'
  const title = profile?.professional_title || 'IT Support & Network Enthusiast'
  const headline =
    profile?.headline ||
    'Computer Science graduate with practical experience in IT support, network operations, troubleshooting, and application support.'
  const location = profile?.location || 'Medan, Indonesia'

  const nameParts = name.trim().split(/\s+/)
  const firstName = nameParts.slice(0, -1).join(' ') || name
  const lastName = nameParts.length > 1 ? nameParts[nameParts.length - 1] : ''

  const initials = nameParts
    .slice(0, 3)
    .map((part) => part[0])
    .join('')
    .toUpperCase()

  const photoUrl = profile?.profile_image_path
    ? supabase.storage
        .from('profile-images')
        .getPublicUrl(profile.profile_image_path).data.publicUrl
    : ''

  const background = dark ? 'bg-[#080e1b]' : 'bg-slate-50'
  const mainText = dark ? 'text-white' : 'text-slate-900'
  const mutedText = dark ? 'text-slate-400' : 'text-slate-600'

  return (
    <section
      id="home"
      className={`relative isolate min-h-screen overflow-hidden pt-28 transition-colors ${background} ${mainText}`}
    >
      {/* Background */}
      <div className="pointer-events-none absolute -right-40 top-10 h-[550px] w-[550px] rounded-full bg-blue-600/15 blur-[140px]" />
      <div className="pointer-events-none absolute -bottom-40 -left-40 h-[450px] w-[450px] rounded-full bg-indigo-600/10 blur-[130px]" />

      <div
        className={`pointer-events-none absolute inset-0 ${
          dark ? 'opacity-[0.035]' : 'opacity-[0.045]'
        }`}
        style={{
          backgroundImage:
            'linear-gradient(rgba(100,116,139,0.5) 1px, transparent 1px), linear-gradient(90deg, rgba(100,116,139,0.5) 1px, transparent 1px)',
          backgroundSize: '55px 55px',
        }}
      />

      <div className="relative mx-auto grid min-h-[700px] max-w-7xl items-center gap-12 px-5 py-16 sm:gap-16 md:min-h-[780px] md:grid-cols-[1.15fr_0.85fr] md:px-8 md:py-20">

        {/* LEFT CONTENT */}
        <motion.div
          initial={shouldReduceMotion ? false : { opacity: 0, x: -35 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.7, ease: 'easeOut' }}
          className="relative z-10"
        >
          <div
            className={`mb-8 inline-flex items-center gap-3 rounded-full border px-4 py-2.5 ${
              dark
                ? 'border-blue-400/20 bg-blue-400/[0.07]'
                : 'border-blue-200 bg-blue-50'
            }`}
          >
            <span className="relative flex h-2.5 w-2.5">
              <span className={`absolute inline-flex h-full w-full rounded-full bg-blue-400 opacity-60 ${shouldReduceMotion ? '' : 'animate-ping'}`} />
              <span className="relative h-2.5 w-2.5 rounded-full bg-blue-500" />
            </span>

            <span className="text-[11px] font-bold tracking-[0.16em] text-blue-500">
              IT PROFESSIONAL PORTFOLIO
            </span>
          </div>

          <p className={`mb-4 text-sm font-semibold tracking-[0.25em] ${mutedText}`}>
            HELLO, I'M
          </p>

          <h1 className="text-[2.7rem] font-extrabold leading-[1.08] tracking-tight sm:text-6xl lg:text-7xl">
            {firstName}
            {lastName && (
              <span className="mt-2 block bg-gradient-to-r from-blue-500 via-blue-400 to-indigo-500 bg-clip-text text-transparent">
                {lastName}
              </span>
            )}
          </h1>

          <div className="mt-8 flex items-center gap-3">
            <span className="h-11 w-1 rounded-full bg-blue-600" />

            <h2
              className={`text-xl font-bold sm:text-2xl ${
                dark ? 'text-slate-200' : 'text-slate-800'
              }`}
            >
              {title}
            </h2>
          </div>

          <p className={`mt-7 max-w-xl text-base leading-8 md:text-lg ${mutedText}`}>
            {headline}
          </p>

          {/* Areas of Interest - dynamically loaded from Admin Skills categories */}
          {skillCategories.length > 0 && (
            <div className="mt-7">
              <p className="mb-3 text-xs font-bold uppercase tracking-[0.18em] text-blue-500">
                Areas of Interest
              </p>

              <div className="flex flex-wrap gap-2">
                {skillCategories.map((category) => (
                  <span
                    key={category.id}
                    className={`rounded-lg border px-3 py-2 text-xs font-medium transition-colors ${
                      dark
                        ? 'border-white/10 bg-white/[0.04] text-slate-300'
                        : 'border-slate-200 bg-slate-50 text-slate-600'
                    }`}
                  >
                    {category.name}
                  </span>
                ))}
              </div>
            </div>
          )}

          {/* CTA */}
          <div className="mt-10 flex flex-wrap gap-4">
            <a
              href="#portfolio"
              className="group inline-flex items-center gap-3 rounded-xl bg-blue-600 px-7 py-4 text-sm font-bold text-white shadow-xl shadow-blue-600/20 transition hover:-translate-y-1 hover:bg-blue-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-400 focus-visible:ring-offset-2"
            >
              Explore My Work
              <ArrowUpRight
                size={18}
                className="transition group-hover:translate-x-1 group-hover:-translate-y-1"
              />
            </a>

            <a
              href="#contact"
              className={`inline-flex items-center gap-3 rounded-xl border px-7 py-4 text-sm font-bold transition hover:-translate-y-1 ${
                dark
                  ? 'border-white/15 bg-white/[0.03] text-white hover:bg-white/10'
                  : 'border-slate-300 bg-white text-slate-800 hover:bg-slate-100'
              }`}
            >
              Contact Me
              <ArrowRight size={18} />
            </a>
          </div>

          {/* Social & Location */}
          <div className={`mt-12 flex flex-wrap items-center gap-6 ${mutedText}`}>
            {profile?.email && (
              <a
                href={`mailto:${profile.email}`}
                aria-label="Email"
                className="transition hover:text-blue-500"
              >
                <Mail size={21} />
              </a>
            )}

            {profile?.linkedin_url && (
              <a
                href={profile.linkedin_url}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="LinkedIn"
                className="text-sm font-bold transition hover:text-blue-500"
              >
                in
              </a>
            )}

            {profile?.github_url && (
              <a
                href={profile.github_url}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="GitHub"
                className="text-sm font-bold transition hover:text-blue-500"
              >
                GH
              </a>
            )}

            <span className={`h-5 w-px ${dark ? 'bg-white/20' : 'bg-slate-300'}`} />

            <span className="flex items-center gap-2 text-xs">
              <MapPin size={15} className="text-blue-500" />
              {location}
            </span>
          </div>
        </motion.div>

        {/* RIGHT PROFILE CARD */}
        <motion.div
          initial={shouldReduceMotion ? false : { opacity: 0, x: 45 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.8, delay: 0.15, ease: 'easeOut' }}
          className="relative flex justify-center md:justify-end"
        >
          <div className="absolute h-[420px] w-[420px] rounded-full border border-blue-500/15" />
          <div className="absolute h-[350px] w-[350px] rounded-full border border-blue-500/15" />

          <div className="relative w-full max-w-[420px]">

            {/* Profile Main Card */}
            <div className="absolute -inset-4 rounded-[35px] bg-gradient-to-br from-blue-500/25 to-indigo-600/10 blur-2xl" />

            <div
              className={`relative overflow-hidden rounded-[30px] border p-5 shadow-2xl ${
                dark
                  ? 'border-white/10 bg-gradient-to-br from-[#192945] to-[#0b1426]'
                  : 'border-slate-200 bg-white'
              }`}
            >
              <div className="mb-5 flex items-center justify-between">
                <span className="text-xs font-bold tracking-widest text-blue-500">
                  PROFILE / 001
                </span>

                <span className={`text-xs ${mutedText}`}>
                  {location}
                </span>
              </div>

              {/* Profile Image */}
              <div
                className={`relative aspect-[4/4.5] overflow-hidden rounded-2xl border ${
                  dark
                    ? 'border-white/10 bg-[#111d32]'
                    : 'border-slate-200 bg-slate-100'
                }`}
              >
                {photoUrl ? (
                  <img
                    src={photoUrl}
                    alt={name}
                    loading="eager"
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <div className="flex h-full items-center justify-center text-7xl font-extrabold text-blue-500">
                    {initials}
                  </div>
                )}

                <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#080e1b] via-[#080e1b]/80 to-transparent p-6 pt-28">
                  <p className="text-[10px] font-bold tracking-[0.2em] text-blue-300">
                    PROFESSIONAL PROFILE
                  </p>

                  <h3 className="mt-2 text-2xl font-bold text-white">
                    {name}
                  </h3>

                  <p className="mt-1 text-sm text-slate-300">
                    {title}
                  </p>
                </div>
              </div>

              {/* Specialization Cards */}
              <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2">

                {/* Networking */}
                <motion.div
                  initial={shouldReduceMotion ? false : { opacity: 0, y: 18 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.5, delay: 0.65 }}
                  whileHover={
                    shouldReduceMotion ? undefined : { y: -6, scale: 1.02 }
                  }
                  className={`rounded-xl border p-4 transition-shadow hover:shadow-xl hover:shadow-blue-500/10 ${
                    dark
                      ? 'border-white/10 bg-white/[0.04]'
                      : 'border-slate-200 bg-slate-50'
                  }`}
                >
                  <Network size={23} className="mb-3 text-blue-500" />

                  <p className={`text-sm font-bold ${mainText}`}>
                    Networking
                  </p>

                  <p className={`mt-1 text-xs ${mutedText}`}>
                    Infrastructure
                  </p>
                </motion.div>

                {/* IT Support */}
                <motion.div
                  initial={shouldReduceMotion ? false : { opacity: 0, y: 18 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.5, delay: 0.8 }}
                  whileHover={
                    shouldReduceMotion ? undefined : { y: -6, scale: 1.02 }
                  }
                  className={`rounded-xl border p-4 transition-shadow hover:shadow-xl hover:shadow-blue-500/10 ${
                    dark
                      ? 'border-white/10 bg-white/[0.04]'
                      : 'border-slate-200 bg-slate-50'
                  }`}
                >
                  <Monitor size={23} className="mb-3 text-blue-500" />

                  <p className={`text-sm font-bold ${mainText}`}>
                    IT Support
                  </p>

                  <p className={`mt-1 text-xs ${mutedText}`}>
                    Troubleshooting
                  </p>
                </motion.div>

              </div>
            </div>

            {/* Professional Focus */}
            <motion.div
              initial={shouldReduceMotion ? false : { opacity: 0, y: 25 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 1 }}
              whileHover={shouldReduceMotion ? undefined : { y: -5 }}
              className={`relative z-10 mt-4 w-fit max-w-full rounded-2xl border px-5 py-4 shadow-xl transition-shadow hover:shadow-blue-500/10 ${
                dark
                  ? 'border-blue-400/20 bg-[#14213a]'
                  : 'border-blue-100 bg-white'
              }`}
            >
              <div className="flex items-center gap-3">
                <div className="rounded-lg bg-blue-500/10 p-2 text-blue-500">
                  <ShieldCheck size={23} />
                </div>

                <div>
                  <p className={`text-[10px] font-semibold uppercase tracking-wider ${mutedText}`}>
                    Professional Focus
                  </p>

                  <p className={`mt-1 text-sm font-bold ${mainText}`}>
                    IT Infrastructure
                  </p>
                </div>
              </div>
            </motion.div>

          </div>
        </motion.div>

      </div>
    </section>
  )
}






function About({ dark, about, educations = [] }) {
  const cardStyle = dark
    ? 'border-white/10 bg-[#111827]'
    : 'border-slate-200 bg-white shadow-sm'

  const heading = dark ? 'text-white' : 'text-slate-900'
  const muted = dark ? 'text-slate-400' : 'text-slate-600'

  function getYear(date) {
    return date ? String(date).slice(0, 4) : ''
  }

  return (
    <section
      id="about"
      className={`relative scroll-mt-20 overflow-hidden py-24 md:py-28 transition-colors duration-300 ${
        dark ? 'bg-[#0b1120]' : 'bg-white'
      }`}
    >
      <div className="pointer-events-none absolute -left-40 top-20 h-80 w-80 rounded-full bg-blue-600/[0.06] blur-[100px]" />

      <div className="relative mx-auto max-w-7xl px-5 md:px-8">

        <SectionHeading
          eyebrow="About Me"
          title="A little about myself."
          description="My background, education, and professional interests."
          dark={dark}
        />

        <div className="grid gap-6 lg:grid-cols-[1.1fr_0.9fr]">

          {/* Professional Background */}
          <ScrollReveal>
          <div className={`group relative overflow-hidden rounded-3xl border p-8 md:p-10 transition-all duration-300 hover:-translate-y-1 hover:border-blue-500/30 hover:shadow-2xl ${cardStyle}`}>
            <div className="absolute -right-10 -top-10 h-40 w-40 rounded-full bg-blue-500/[0.07] blur-2xl transition-transform duration-500 group-hover:scale-125" />

            <div className="relative">
              <div className="mb-7 flex items-center gap-3">
                <div className="rounded-xl bg-blue-500/10 p-3 text-blue-500">
                  <BriefcaseBusiness size={24} />
                </div>

                <div>
                  <p className="text-xs font-bold uppercase tracking-[0.18em] text-blue-500">
                    Who I Am
                  </p>
                  <h3 className={`mt-1 text-xl font-bold ${heading}`}>
                    Professional Background
                  </h3>
                </div>
              </div>

              <p className={`text-sm leading-8 md:text-base ${muted}`}>
                {about || 'Information about me is currently unavailable.'}
              </p>

            </div>
          </div>
          </ScrollReveal>

          {/* Education */}
          <ScrollReveal delay={0.1}>
          <div className={`rounded-3xl border p-8 md:p-10 transition-all duration-300 hover:-translate-y-1 hover:border-blue-500/30 hover:shadow-2xl ${cardStyle}`}>
            <div className="mb-8 flex items-center gap-3">
              <div className="rounded-xl bg-blue-500/10 p-3 text-blue-500">
                <GraduationCap size={24} />
              </div>

              <div>
                <p className="text-xs font-bold uppercase tracking-[0.18em] text-blue-500">
                  Academic Background
                </p>
                <h3 className={`mt-1 text-xl font-bold ${heading}`}>
                  Education
                </h3>
              </div>
            </div>

            {educations.length > 0 ? (
              <div className="relative space-y-7">
                <div className={`absolute bottom-2 left-[7px] top-2 w-px ${
                  dark ? 'bg-white/10' : 'bg-slate-200'
                }`} />

                {educations.map((education) => (
                  <div key={education.id} className="relative pl-8">
                    <span className={`absolute left-0 top-1.5 h-4 w-4 rounded-full border-[3px] border-blue-500 ${dark ? 'bg-[#0b1120]' : 'bg-white'}`} />

                    <p className="text-xs font-bold tracking-wide text-blue-500">
                      {getYear(education.start_date)}
                      {' - '}
                      {education.is_current
                        ? 'Present'
                        : getYear(education.end_date) || '—'}
                    </p>

                    <h4 className={`mt-2 font-bold leading-relaxed ${heading}`}>
                      {education.degree || education.major || 'Education'}
                    </h4>

                    {education.major && education.degree && (
                      <p className={`mt-1 text-sm ${muted}`}>
                        {education.major}
                      </p>
                    )}

                    <p className={`mt-2 text-sm font-medium ${muted}`}>
                      {education.institution}
                    </p>

                    {education.location && (
                      <p className={`mt-1 text-xs ${muted}`}>
                        {education.location}
                      </p>
                    )}

                    {education.description && (
                      <p className={`mt-3 text-sm leading-7 ${muted}`}>
                        {education.description}
                      </p>
                    )}
                  </div>
                ))}
              </div>
            ) : (
              <p className={`text-sm ${muted}`}>
                Education information is not available.
              </p>
            )}
          </div>
          </ScrollReveal>
        </div>
      </div>
    </section>
  )
}







function CV({
  dark,
  cv,
  experiences = [],
  certifications = [],
}) {
  const cardStyle = dark
    ? 'border-white/10 bg-[#111827]'
    : 'border-slate-200 bg-white shadow-sm'

  const heading = dark ? 'text-white' : 'text-slate-900'
  const muted = dark ? 'text-slate-400' : 'text-slate-600'
  const [selectedExperience, setSelectedExperience] = useState(null)

  function getYear(date) {
    return date ? String(date).slice(0, 4) : ''
  }

  return (
    <section
      id="cv"
      className={`relative scroll-mt-20 overflow-hidden py-24 md:py-28 transition-colors duration-300 ${
        dark ? 'bg-[#111827]' : 'bg-slate-50'
      }`}
    >
      <div className="pointer-events-none absolute -right-40 top-20 h-96 w-96 rounded-full bg-blue-600/[0.05] blur-[120px]" />

      <div className="relative mx-auto max-w-7xl px-5 md:px-8">

        <SectionHeading
          eyebrow="Curriculum Vitae"
          title="My professional journey."
          description="An overview of my professional experience and technical certifications."
          dark={dark}
        />

        <div className="grid gap-8 lg:grid-cols-2">

          {/* LEFT COLUMN */}
          <ScrollReveal>
          <div className="space-y-8">

            {/* Certifications */}
            <div>
              
<a
  href="https://drive.google.com/drive/folders/1MTFReOGhsehFfUtfdCdjDh-Bq_hlRM9k?usp=sharing"
  target="_blank"
  rel="noopener noreferrer"
  aria-label="View all certifications and training certificates on Google Drive"
  className="group mb-5 flex items-center gap-3 rounded-xl transition-all duration-300 hover:-translate-y-1"
>
  <div className="rounded-xl bg-blue-500/10 p-3 text-blue-500 transition-all duration-300 group-hover:bg-blue-500 group-hover:text-white">
    <Award size={23} />
  </div>

  <div className="flex-1">
    <p className="text-xs font-bold uppercase tracking-widest text-blue-500">
      Professional Development
    </p>
    <h3 className={`text-xl font-bold transition-colors ${heading} group-hover:text-blue-500`}>
      Certifications & Training
    </h3>
    <p className="mt-1 text-xs text-slate-500">
      Click to view all certificates
    </p>
  </div>

  <ExternalLink
    size={17}
    className="text-slate-400 transition-all duration-300 group-hover:translate-x-1 group-hover:text-blue-500"
  />
</a>


              <div className={`rounded-2xl border p-6 md:p-7 ${cardStyle}`}>
                {certifications.length > 0 ? (
                  <div className="space-y-5">
                    {certifications.map((item) => (
                      <div key={item.id} className="flex gap-4">
                        <div className="mt-1 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-blue-500/10 text-blue-500">
                          <Award size={18} />
                        </div>

                        <div className="min-w-0">
                          <h4 className={`text-sm font-bold ${heading}`}>
                            {item.name}
                          </h4>

                          {item.issuer && (
                            <p className={`mt-1 text-xs ${muted}`}>
                              {item.issuer}
                            </p>
                          )}

                          {item.issue_date && (
                            <p className="mt-2 text-xs text-blue-500">
                              Issued {getYear(item.issue_date)}
                            </p>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className={`text-sm ${muted}`}>
                    No certifications available.
                  </p>
                )}
              </div>
            </div>
          </div>

          </ScrollReveal>

          {/* RIGHT COLUMN - EXPERIENCE */}
          <ScrollReveal delay={0.1}>
          <div>
            <div className="mb-5 flex items-center gap-3">
              <div className="rounded-xl bg-blue-500/10 p-3 text-blue-500">
                <BriefcaseBusiness size={23} />
              </div>

              <div>
                <p className="text-xs font-bold uppercase tracking-widest text-blue-500">
                  Career
                </p>
                <h3 className={`text-xl font-bold ${heading}`}>
                  Experience
                </h3>
              </div>
            </div>

            {experiences.length > 0 ? (
              <div className="relative space-y-4">
                {experiences.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setSelectedExperience(item)}
                    className={`group relative block w-full overflow-hidden rounded-2xl border p-5 text-left transition-all duration-300 hover:-translate-y-1 hover:border-blue-500/50 hover:shadow-xl ${cardStyle}`}
                    aria-label={`View details for ${item.position || 'experience'} at ${item.company || 'company'}`}
                  >
                    <span className="absolute inset-y-0 left-0 w-1 bg-blue-500" />
                    <div className="flex items-start justify-between gap-4">
                      <div className="min-w-0">
                        <span className="inline-flex rounded-full bg-blue-500/10 px-3 py-1.5 text-[10px] font-bold uppercase tracking-wider text-blue-500">
                          {item.employment_type || 'Professional Experience'}
                        </span>
                        <h4 className={`mt-4 text-base font-bold leading-snug ${heading}`}>
                          {item.position || 'Position not specified'}
                        </h4>
                        <p className={`mt-1 text-sm font-semibold ${muted}`}>
                          {item.company || 'Company not specified'}
                        </p>
                      </div>
                      <div className="flex shrink-0 flex-col items-end gap-3">
                        <span className={`text-xs ${muted}`}>
                          {getYear(item.start_date)}{' - '}{item.is_current ? 'Present' : getYear(item.end_date) || '—'}
                        </span>
                        <span className="flex h-10 w-10 items-center justify-center rounded-full bg-blue-600 text-white transition-transform duration-300 group-hover:translate-x-1">
                          <ArrowUpRight size={19} />
                        </span>
                      </div>
                    </div>
                    {item.location && (
                      <p className={`mt-3 text-xs ${muted}`}>{item.location}</p>
                    )}
                    <p className="mt-3 text-xs font-semibold text-blue-500">View experience details</p>
                  </button>
                ))}
              </div>
            ) : (
              <div className={`rounded-2xl border p-7 ${cardStyle}`}>
                <p className={`text-sm ${muted}`}>
                  Professional experience information is not available.
                </p>
              </div>
            )}

            {selectedExperience && (
              <div
                className="fixed inset-0 z-[200] flex items-center justify-center overflow-y-auto bg-black/75 p-4 backdrop-blur-sm"
                onClick={() => setSelectedExperience(null)}
              >
                <div
                  role="dialog"
                  aria-modal="true"
                  aria-labelledby="experience-modal-title"
                  className={`my-auto w-full max-w-2xl rounded-3xl border p-6 shadow-2xl md:p-8 ${dark ? 'border-white/10 bg-[#111827] text-white' : 'border-slate-200 bg-white text-slate-900'}`}
                  onClick={(event) => event.stopPropagation()}
                >
                  <div className="mb-6 flex items-start justify-between gap-4">
                    <div className="flex items-center gap-3">
                      <div className="rounded-xl bg-blue-500/10 p-3 text-blue-500">
                        <BriefcaseBusiness size={23} />
                      </div>
                      <div>
                        <p className="text-xs font-bold uppercase tracking-widest text-blue-500">Career Experience</p>
                        <p className={`mt-1 text-xs ${muted}`}>{selectedExperience.employment_type || 'Professional Experience'}</p>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => setSelectedExperience(null)}
                      aria-label="Close experience details"
                      className={`rounded-full p-2 transition ${dark ? 'hover:bg-white/10' : 'hover:bg-slate-100'}`}
                    >
                      <X size={21} />
                    </button>
                  </div>
                  <h3 id="experience-modal-title" className="text-2xl font-bold md:text-3xl">
                    {selectedExperience.position || 'Position not specified'}
                  </h3>
                  <p className="mt-2 text-base font-semibold text-blue-500">{selectedExperience.company || 'Company not specified'}</p>
                  <div className={`mt-5 flex flex-wrap gap-x-5 gap-y-2 border-b pb-5 text-sm ${dark ? 'border-white/10 text-slate-400' : 'border-slate-200 text-slate-600'}`}>
                    <span>{getYear(selectedExperience.start_date)}{' - '}{selectedExperience.is_current ? 'Present' : getYear(selectedExperience.end_date) || '—'}</span>
                    {selectedExperience.location && <span>{selectedExperience.location}</span>}
                  </div>
                  <div className={`mt-6 whitespace-pre-line text-sm leading-8 ${muted}`}>
                    {selectedExperience.description || 'No additional description is available for this experience.'}
                  </div>
                </div>
              </div>
            )}
          </div>
          </ScrollReveal>
        </div>

        {/* CV DOCUMENT */}
        <ScrollReveal delay={0.12}>
        <div className={`mt-12 overflow-hidden rounded-3xl border p-7 md:p-9 transition-all duration-300 hover:border-blue-500/30 ${cardStyle}`}>
          <div className="flex flex-col justify-between gap-7 md:flex-row md:items-center">

            <div className="flex items-start gap-4">
              <div className="rounded-2xl bg-blue-500/10 p-4 text-blue-500">
                <Download size={27} />
              </div>

              <div>
                <p className="text-xs font-bold uppercase tracking-[0.18em] text-blue-500">
                  Resume Document
                </p>

                <h3 className={`mt-2 text-xl font-bold md:text-2xl ${heading}`}>
                  {cv?.title || 'Professional CV'}
                </h3>

                <p className={`mt-2 max-w-xl text-sm leading-7 ${muted}`}>
                  {cv
                    ? 'Explore or download my latest professional curriculum vitae in PDF format.'
                    : 'My latest CV document is currently unavailable.'}
                </p>
              </div>
            </div>

            {cv?.downloadUrl ? (
              <div className="flex shrink-0 flex-wrap gap-3">
                <a
                  href={cv.downloadUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={`inline-flex items-center gap-2 rounded-xl border px-5 py-3 text-sm font-semibold transition hover:-translate-y-0.5 ${
                    dark
                      ? 'border-white/15 text-white hover:bg-white/10'
                      : 'border-slate-300 text-slate-700 hover:bg-slate-100'
                  }`}
                >
                  <ExternalLink size={17} />
                  Preview
                </a>

                <a
                  href={cv.downloadUrl}
                  download
                  className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white shadow-lg shadow-blue-600/20 transition hover:-translate-y-0.5 hover:bg-blue-500"
                >
                  <Download size={17} />
                  Download CV
                </a>
              </div>
            ) : (
              <span className={`rounded-xl px-5 py-3 text-sm ${muted}`}>
                No active CV
              </span>
            )}
          </div>
        </div>
        </ScrollReveal>
      </div>
    </section>
  )
}




function Skills({ dark, skills = [], skillCategories = [] }) {
  const displayGroups = skillCategories
    .map((category) => {
      const existingGroup = skillCategoryIcons.find(
        (group) =>
          group.category.toLowerCase() === category.name.toLowerCase()
      )

      return {
        id: category.id,
        title: category.name,
        icon: existingGroup?.icon || Layers3,
        skills: skills
          .filter((skill) => skill.category_id === category.id)
          .map((skill) => skill.name),
      }
    })
    .filter((group) => group.skills.length > 0)

  const cardStyle = dark
    ? 'border-white/10 bg-[#111827] hover:border-blue-400/40'
    : 'border-slate-200 bg-white shadow-sm hover:border-blue-300'

  const headingStyle = dark ? 'text-white' : 'text-slate-900'
  const mutedStyle = dark ? 'text-slate-400' : 'text-slate-500'

  return (
    <section
      id="skills"
      className={`scroll-mt-20 px-5 py-24 transition-colors duration-300 md:px-6 md:py-28 ${
        dark ? 'bg-[#0b1120]' : 'bg-slate-50'
      }`}
    >
      <div className="mx-auto max-w-7xl">
        <SectionHeading
          dark={dark}
          eyebrow="TECHNICAL EXPERTISE"
          title="Skills & Technologies"
          description="Teknologi dan kemampuan teknis yang saya pelajari dan gunakan dalam berbagai latihan serta proyek."
        />

        {displayGroups.length > 0 ? (
          <div className="mt-14 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {displayGroups.map((group, index) => {
              const Icon = group.icon

              return (
                <ScrollReveal key={group.id} delay={index * 0.08}>
                  <div
                    className={`group rounded-2xl border p-7 transition-all duration-300 hover:-translate-y-1 hover:shadow-xl ${cardStyle}`}
                  >
                  <div className="mb-6 flex items-center gap-4">
                    <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-blue-500/10 text-blue-500 transition-colors group-hover:bg-blue-500 group-hover:text-white">
                      <Icon size={23} />
                    </div>

                    <div>
                      <h3 className={`text-lg font-bold ${headingStyle}`}>
                        {group.title}
                      </h3>
                      <p className={`text-xs ${mutedStyle}`}>
                        {group.skills.length} technical skills
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-wrap gap-2">
                    {group.skills.map((skill, index) => (
                      <span
                        key={`${group.id}-${index}`}
                        className={`rounded-lg border px-3 py-2 text-sm transition-colors ${
                          dark
                            ? 'border-white/10 bg-white/[0.03] text-slate-300 hover:border-blue-400/40 hover:text-blue-300'
                            : 'border-slate-200 bg-slate-50 text-slate-700 hover:border-blue-300 hover:text-blue-600'
                        }`}
                      >
                        {skill}
                      </span>
                    ))}
                  </div>
                  </div>
                </ScrollReveal>
              )
            })}
          </div>
        ) : (
          <div
            className={`mt-14 rounded-2xl border p-10 text-center ${
              cardStyle
            }`}
          >
            <Layers3
              size={36}
              className={`mx-auto mb-4 ${mutedStyle}`}
            />
            <h3 className={`font-semibold ${headingStyle}`}>
              Belum ada skills
            </h3>
            <p className={`mt-2 text-sm ${mutedStyle}`}>
              Skills yang ditambahkan melalui halaman admin akan tampil di sini.
            </p>
          </div>
        )}
      </div>
    </section>
  )
}





function Portfolio({
  dark,
  onSelect,
  portfolios = [],
  portfolioCategories = [],
  images = [],
  files = [],
}) {
  const [filter, setFilter] = useState('All')
  const shouldReduceMotion = useReducedMotion()

  // Keep all project content connected to the existing Supabase data.
  const displayProjects = portfolios.map((project) => {
    const category = portfolioCategories.find(
      (item) => item.id === project.category_id
    )

    const existingProject = projectCategoryIcons.find(
      (item) =>
        item.category.toLowerCase() ===
        (category?.name || '').toLowerCase()
    )

    return {
      ...project,
      category: category?.name || 'Other',
      icon: existingProject?.icon || Layers3,
      year:
        project.start_date?.slice(0, 4) ||
        project.created_at?.slice(0, 4) ||
        '',
      technologies: project.tools || [],
      images: images.filter((image) => image.portfolio_id === project.id),
      files: files.filter((file) => file.portfolio_id === project.id),
    }
  })

  const categories = [
    'All',
    ...new Set(displayProjects.map((project) => project.category)),
  ]

  const filteredProjects =
    filter === 'All'
      ? displayProjects
      : displayProjects.filter((project) => project.category === filter)

  const headingStyle = dark ? 'text-white' : 'text-slate-900'
  const mutedStyle = dark ? 'text-slate-400' : 'text-slate-500'

  return (
    <section
      id="portfolio"
      className={`scroll-mt-20 px-5 py-24 transition-colors duration-300 md:px-8 md:py-28 ${
        dark ? 'bg-[#0b1120]' : 'bg-white'
      }`}
    >
      <div className="mx-auto max-w-7xl">
        <SectionHeading
          dark={dark}
          eyebrow="SELECTED WORK"
          title="Projects & Portfolio"
          description="Beberapa proyek dan simulasi praktik yang saya kerjakan untuk mengembangkan kemampuan di bidang IT."
        />

        <div className="mt-10 flex flex-wrap justify-center gap-3">
          {categories.map((category) => {
            const active = filter === category

            return (
              <motion.button
                key={category}
                type="button"
                onClick={() => setFilter(category)}
                whileHover={shouldReduceMotion ? undefined : { y: -2 }}
                whileTap={shouldReduceMotion ? undefined : { scale: 0.96 }}
                className={`rounded-full px-5 py-2.5 text-sm font-semibold transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 ${
                  active
                    ? 'bg-blue-600 text-white shadow-lg shadow-blue-600/20'
                    : dark
                      ? 'border border-white/10 bg-white/[0.03] text-slate-300 hover:border-blue-400/40 hover:text-white'
                      : 'border border-slate-200 bg-slate-50 text-slate-600 hover:border-blue-300 hover:text-blue-600'
                }`}
              >
                {category}
              </motion.button>
            )
          })}
        </div>

        <motion.div layout className="mt-10 grid gap-7 md:grid-cols-2 lg:grid-cols-3">
          <AnimatePresence mode="popLayout">
            {filteredProjects.length > 0 ? (
              filteredProjects.map((project, index) => {
                const Icon = project.icon
                const coverImage = project.images[0]?.publicUrl

                return (
                  <motion.article
                    layout
                    key={project.id}
                    initial={shouldReduceMotion ? false : { opacity: 0, y: 24 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={shouldReduceMotion ? undefined : { opacity: 0, y: -12 }}
                    transition={{ duration: 0.38, delay: shouldReduceMotion ? 0 : index * 0.045, ease: [0.22, 1, 0.36, 1] }}
                    whileHover={shouldReduceMotion ? undefined : { y: -8, scale: 1.015 }}
                    whileTap={shouldReduceMotion ? undefined : { scale: 0.99 }}
                    onClick={() => onSelect(project)}
                    onKeyDown={(event) => {
                      if (event.key === 'Enter' || event.key === ' ') {
                        event.preventDefault()
                        onSelect(project)
                      }
                    }}
                    role="button"
                    tabIndex={0}
                    aria-label={`View details for ${project.title}`}
                    className={`group cursor-pointer overflow-hidden rounded-3xl border text-left shadow-sm transition-[border-color,box-shadow] duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 ${
                      dark
                        ? 'border-white/10 bg-[#111827] hover:border-blue-400/50 hover:shadow-2xl hover:shadow-blue-950/30'
                        : 'border-slate-200 bg-white hover:border-blue-300 hover:shadow-2xl hover:shadow-blue-900/10'
                    }`}
                  >
                    <div className={`relative aspect-[16/10] overflow-hidden ${dark ? 'bg-slate-800' : 'bg-slate-100'}`}>
                      {coverImage ? (
                        <motion.img
                          src={coverImage}
                          alt={project.title}
                          loading="lazy"
                          className="h-full w-full object-cover"
                          whileHover={shouldReduceMotion ? undefined : { scale: 1.075 }}
                          transition={{ duration: 0.65, ease: 'easeOut' }}
                        />
                      ) : (
                        <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-blue-600/15 to-indigo-500/5">
                          <Icon size={58} className="text-blue-500/70 transition-transform duration-500 group-hover:scale-110" />
                        </div>
                      )}

                      <div className="absolute inset-0 bg-gradient-to-t from-slate-950/75 via-slate-950/5 to-transparent opacity-80 transition-opacity duration-300 group-hover:opacity-100" />

                      <div className="absolute left-4 top-4">
                        <span className="rounded-full border border-white/20 bg-slate-950/70 px-3 py-1.5 text-xs font-semibold text-white backdrop-blur-md">
                          {project.category}
                        </span>
                      </div>

                      <motion.span
                        initial={false}
                        animate={{ opacity: 0, x: 8, y: 8 }}
                        whileHover={{ opacity: 1, x: 0, y: 0 }}
                        className="absolute bottom-4 right-4 flex h-11 w-11 items-center justify-center rounded-full bg-white text-slate-900 shadow-xl"
                      >
                        <ArrowUpRight size={19} />
                      </motion.span>
                    </div>

                    <div className="p-6">
                      <div className="mb-3 flex items-center justify-between gap-3">
                        <span className={`text-xs font-medium ${mutedStyle}`}>
                          {project.year || 'Project'}
                        </span>
                        <span className="flex items-center gap-1 text-xs font-semibold text-blue-500 transition-transform duration-300 group-hover:translate-x-1">
                          View Details <ChevronRight size={14} />
                        </span>
                      </div>

                      <h3 className={`text-xl font-bold leading-snug transition-colors duration-300 group-hover:text-blue-500 ${headingStyle}`}>
                        {project.title}
                      </h3>

                      <p className={`mt-3 line-clamp-3 text-sm leading-7 ${mutedStyle}`}>
                        {project.description || 'Project documentation and technical implementation.'}
                      </p>

                      {project.technologies.length > 0 && (
                        <div className="mt-5 flex flex-wrap gap-2">
                          {project.technologies.slice(0, 3).map((technology, technologyIndex) => (
                            <span
                              key={`${project.id}-${technologyIndex}`}
                              className={`rounded-md px-2.5 py-1 text-xs transition-colors ${
                                dark ? 'bg-white/[0.06] text-slate-300 group-hover:bg-blue-500/10' : 'bg-slate-100 text-slate-600 group-hover:bg-blue-50'
                              }`}
                            >
                              {technology}
                            </span>
                          ))}
                          {project.technologies.length > 3 && (
                            <span className={`rounded-md px-2.5 py-1 text-xs ${mutedStyle}`}>
                              +{project.technologies.length - 3}
                            </span>
                          )}
                        </div>
                      )}
                    </div>
                  </motion.article>
                )
              })
            ) : (
              <motion.div
                key="empty-projects"
                initial={shouldReduceMotion ? false : { opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                className={`col-span-full rounded-2xl border p-12 text-center ${dark ? 'border-white/10 bg-[#111827]' : 'border-slate-200 bg-slate-50'}`}
              >
                <Layers3 size={40} className={`mx-auto mb-4 ${mutedStyle}`} />
                <h3 className={`text-lg font-semibold ${headingStyle}`}>Belum ada project</h3>
                <p className={`mt-2 text-sm ${mutedStyle}`}>
                  Project yang sudah dipublikasikan melalui halaman admin akan tampil di sini.
                </p>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>
      </div>
    </section>
  )
}

function Certifications({ dark, certifications = [] }) {
  const headingStyle = dark ? 'text-white' : 'text-slate-900'
  const mutedStyle = dark ? 'text-slate-400' : 'text-slate-500'

  const cardStyle = dark
    ? 'border-white/10 bg-[#111827] hover:border-blue-400/40'
    : 'border-slate-200 bg-white shadow-sm hover:border-blue-300'

  const formatDate = (date) => {
    if (!date) return ''

    return new Date(`${date.slice(0, 10)}T00:00:00Z`).toLocaleDateString(
      'id-ID',
      {
        month: 'long',
        year: 'numeric',
        timeZone: 'UTC',
      }
    )
  }

  return (
    <section
      id="certifications"
      className={`scroll-mt-20 px-5 py-24 transition-colors duration-300 md:px-6 md:py-28 ${
        dark ? 'bg-[#0b1120]' : 'bg-slate-50'
      }`}
    >
      <div className="mx-auto max-w-7xl">
        <SectionHeading
          dark={dark}
          eyebrow="LEARNING & DEVELOPMENT"
          title="Certifications & Training"
          description="Sertifikasi dan pelatihan yang mendukung pengembangan kemampuan teknis serta profesional saya."
        />

        {certifications.length > 0 ? (
          <div className="mt-14 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
           
           {certifications.map((certification, index) => (
  <ScrollReveal key={certification.id} delay={index * 0.08}>
    <article 
              
                className={`group flex flex-col overflow-hidden rounded-2xl border transition-all duration-300 hover:-translate-y-1 hover:shadow-xl ${cardStyle}`}
              >
                <div
                  className={`relative flex aspect-[16/10] items-center justify-center overflow-hidden ${
                    dark ? 'bg-slate-800' : 'bg-slate-100'
                  }`}
                >
                  {certification.imageUrl ? (
                    <img
                      src={certification.imageUrl}
                      alt={`Sertifikat ${certification.name}`}
                      className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                  ) : (
                    <div className="flex flex-col items-center gap-3 text-blue-500">
                      <Award size={54} strokeWidth={1.4} />
                      <span className="text-xs font-semibold tracking-widest">
                        CERTIFICATION
                      </span>
                    </div>
                  )}

                  <div className="absolute left-4 top-4">
                    <span className="rounded-full border border-white/20 bg-slate-950/70 px-3 py-1.5 text-xs font-semibold text-white backdrop-blur-md">
                      {certification.does_not_expire
                        ? 'No Expiration'
                        : certification.expiry_date
                          ? 'Certification'
                          : 'Training'}
                    </span>
                  </div>
                </div>

                <div className="flex flex-1 flex-col p-6">
                  <p className="text-xs font-semibold uppercase tracking-wider text-blue-500">
                    {certification.issuer || 'Professional Development'}
                  </p>

                  <h3 className={`mt-3 text-lg font-bold leading-snug ${headingStyle}`}>
                    {certification.name}
                  </h3>

                  {certification.description && (
                    <p className={`mt-3 line-clamp-3 text-sm leading-7 ${mutedStyle}`}>
                      {certification.description}
                    </p>
                  )}

                  <div className={`mt-5 space-y-2 border-t pt-4 text-xs ${dark ? 'border-white/10' : 'border-slate-100'} ${mutedStyle}`}>
                    {certification.issue_date && (
                      <p>
                        Issued: {formatDate(certification.issue_date)}
                      </p>
                    )}

                    {!certification.does_not_expire &&
                      certification.expiry_date && (
                        <p>
                          Expires: {formatDate(certification.expiry_date)}
                        </p>
                      )}

                    {certification.credential_id && (
                      <p className="break-all">
                        Credential ID: {certification.credential_id}
                      </p>
                    )}
                  </div>

                  <div className="mt-auto flex flex-wrap gap-3 pt-6">
                    {certification.pdfUrl && (
                      <a
                        href={certification.pdfUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-blue-700"
                        onClick={(event) => event.stopPropagation()}
                      >
                        <Download size={14} />
                        View PDF
                      </a>
                    )}

                    {certification.credential_url && (
                      <a
                        href={certification.credential_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className={`inline-flex items-center gap-2 rounded-lg border px-4 py-2.5 text-xs font-semibold transition-colors ${
                          dark
                            ? 'border-white/10 text-slate-300 hover:border-blue-400/40 hover:text-white'
                            : 'border-slate-200 text-slate-600 hover:border-blue-300 hover:text-blue-600'
                        }`}
                        onClick={(event) => event.stopPropagation()}
                      >
                        <ExternalLink size={14} />
                        Verify
                      </a>
                    )}
                  </div>
                </div>
              </article>
    </ScrollReveal>
  ))}
          </div>
        ) : (
          <div className={`mt-14 rounded-2xl border p-12 text-center ${cardStyle}`}>
            <Award size={40} className={`mx-auto mb-4 ${mutedStyle}`} />
            <h3 className={`text-lg font-semibold ${headingStyle}`}>
              Belum ada sertifikasi
            </h3>
            <p className={`mt-2 text-sm ${mutedStyle}`}>
              Sertifikasi dan pelatihan yang dipublikasikan melalui halaman admin akan tampil di sini.
            </p>
          </div>
        )}
      </div>
    </section>
  )
}





function Contact({ dark, profile }) {
  const name = profile?.full_name || 'Portfolio'
  const email = profile?.email || ''
  const phone = profile?.phone || ''
  const location = profile?.location || ''

  const headingStyle = dark ? 'text-white' : 'text-slate-900'
  const mutedStyle = dark ? 'text-slate-400' : 'text-slate-500'

  const cardStyle = dark
    ? 'border-white/10 bg-[#111827]'
    : 'border-slate-200 bg-white shadow-sm'

  const socialLinks = [
    {
      label: 'GitHub',
      url: profile?.github_url,
    },
    {
      label: 'LinkedIn',
      url: profile?.linkedin_url,
    },
  ].filter((item) => item.url)

  return (
    <>
      <section
        id="contact"
        className={`scroll-mt-20 px-5 py-24 transition-colors duration-300 md:px-6 md:py-28 ${
          dark ? 'bg-[#0b1120]' : 'bg-slate-50'
        }`}
      >
        <div className="mx-auto max-w-7xl">
          <SectionHeading
            dark={dark}
            eyebrow="GET IN TOUCH"
            title="Let's Work Together"
            description="Terbuka untuk kesempatan kerja, kolaborasi, dan diskusi seputar teknologi informasi."
          />

          <div className="mt-14 grid gap-8 lg:grid-cols-[1.1fr_0.9fr]">
            <ScrollReveal>
            <div className={`rounded-3xl border p-8 md:p-10 transition-all duration-300 hover:-translate-y-1 hover:border-blue-500/30 hover:shadow-2xl ${cardStyle}`}>
              <div className="mb-8 flex h-14 w-14 items-center justify-center rounded-2xl bg-blue-500/10 text-blue-500">
                <Mail size={27} />
              </div>

              <h3 className={`text-2xl font-bold md:text-3xl ${headingStyle}`}>
                Have a project or opportunity?
              </h3>

              <p className={`mt-4 max-w-xl text-sm leading-8 ${mutedStyle}`}>
                Saya tertarik untuk mengembangkan kemampuan, menghadapi tantangan
                teknis baru, dan berkontribusi dalam lingkungan kerja IT yang
                profesional.
              </p>

              {email ? (
                <a
                  href={`mailto:${email}`}
                  className="mt-8 inline-flex items-center gap-3 rounded-xl bg-blue-600 px-6 py-3.5 text-sm font-semibold text-white shadow-lg shadow-blue-600/20 transition-all hover:-translate-y-1 hover:bg-blue-700"
                >
                  <Mail size={17} />
                  Send Me an Email
                  <ArrowUpRight size={17} />
                </a>
              ) : (
                <p className={`mt-8 text-sm ${mutedStyle}`}>
                  Email belum tersedia.
                </p>
              )}
            </div>
            </ScrollReveal>

            <ScrollReveal delay={0.1}>
            <div className="grid gap-4">
              <div className={`rounded-2xl border p-6 ${cardStyle}`}>
                <div className="flex items-center gap-4">
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-blue-500/10 text-blue-500">
                    <Mail size={20} />
                  </div>

                  <div className="min-w-0">
                    <p className={`text-xs ${mutedStyle}`}>Email Address</p>
                    <p className={`mt-1 break-all text-sm font-semibold ${headingStyle}`}>
                      {email || 'Not provided'}
                    </p>
                  </div>
                </div>
              </div>

              <div className={`rounded-2xl border p-6 ${cardStyle}`}>
                <div className="flex items-center gap-4">
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-blue-500/10 text-blue-500">
                    <MapPin size={20} />
                  </div>

                  <div>
                    <p className={`text-xs ${mutedStyle}`}>Location</p>
                    <p className={`mt-1 text-sm font-semibold ${headingStyle}`}>
                      {location || 'Not provided'}
                    </p>
                  </div>
                </div>
              </div>

              {phone && (
                <div className={`rounded-2xl border p-6 ${cardStyle}`}>
                  <div className="flex items-center gap-4">
                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-blue-500/10 text-blue-500">
                      <Phone size={20} />
                    </div>

                    <div>
                      <p className={`text-xs ${mutedStyle}`}>Phone Number</p>
                      <a
                        href={`tel:${phone}`}
                        className={`mt-1 block text-sm font-semibold transition-colors hover:text-blue-500 ${headingStyle}`}
                      >
                        {phone}
                      </a>
                    </div>
                  </div>
                </div>
              )}

              {socialLinks.length > 0 && (
                <div className={`rounded-2xl border p-6 ${cardStyle}`}>
                  <p className={`mb-4 text-xs ${mutedStyle}`}>
                    Find me on
                  </p>

                  <div className="flex flex-wrap gap-3">
                    {socialLinks.map((social) => (
                      <a
                        key={social.label}
                        href={social.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className={`inline-flex items-center gap-2 rounded-lg border px-4 py-2.5 text-sm font-semibold transition-colors ${
                          dark
                            ? 'border-white/10 text-slate-300 hover:border-blue-400/40 hover:text-white'
                            : 'border-slate-200 text-slate-600 hover:border-blue-300 hover:text-blue-600'
                        }`}
                      >
                        {social.label}
                        <ArrowUpRight size={15} />
                      </a>
                    ))}
                  </div>
                </div>
              )}
            </div>
            </ScrollReveal>
          </div>
        </div>
      </section>

      <footer
        className={`min-h-[45vh] flex items-center border-t px-6 py-10 ${
          dark
            ? 'border-white/10 bg-[#080d18]'
            : 'border-slate-200 bg-white'
        }`}
      >
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 text-center md:flex-row md:text-left">
          <div>
            <p className={`font-bold ${headingStyle}`}>{name}</p>
            <p className={`mt-1 text-xs ${mutedStyle}`}>
              IT Support • Network • Application Support
            </p>
          </div>

          <p className={`text-xs ${mutedStyle}`}>
            © {new Date().getFullYear()} {name}. All rights reserved.
          </p>

          <a
            href="#home"
            className="text-xs font-semibold text-blue-500 transition-colors hover:text-blue-400"
          >
            Back to top ↑
          </a>
        </div>
      </footer>
    </>
  )
}






function ProjectModal({ project, onClose, dark }) {
  const [selectedImage, setSelectedImage] = useState(null)
  const shouldReduceMotion = useReducedMotion()

  useEffect(() => {
    if (!project) return undefined

    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'

    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        if (selectedImage) setSelectedImage(null)
        else onClose()
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => {
      document.body.style.overflow = previousOverflow
      window.removeEventListener('keydown', handleKeyDown)
    }
  }, [project, selectedImage, onClose])

  if (!project) return null

  const Icon = project.icon
  const selectedImageIndex = project.images?.findIndex(
    (image) => image.id === selectedImage?.id
  ) ?? -1

  const changeImage = (direction) => {
    const total = project.images?.length || 0
    if (total < 2) return
    const nextIndex = (selectedImageIndex + direction + total) % total
    setSelectedImage(project.images[nextIndex])
  }

  return (
    <>
      <motion.div
        initial={shouldReduceMotion ? false : { opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={shouldReduceMotion ? undefined : { opacity: 0 }}
        transition={{ duration: 0.2 }}
        className="fixed inset-0 z-[100] flex items-center justify-center overflow-y-auto bg-black/80 p-4 backdrop-blur-sm"
        onClick={onClose}
      >
        <motion.div
          initial={shouldReduceMotion ? false : { opacity: 0, y: 24, scale: 0.98 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={shouldReduceMotion ? undefined : { opacity: 0, y: 12, scale: 0.985 }}
          transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
          role="dialog"
          aria-modal="true"
          aria-labelledby="project-title"
          className={`my-auto w-full max-w-3xl rounded-3xl border p-6 shadow-2xl md:p-7 ${dark ? 'border-white/10 bg-[#111827] text-white' : 'border-slate-200 bg-white text-slate-900'}`}
          onClick={(event) => event.stopPropagation()}
        >
          <div className="mb-6 flex items-center justify-between">
            <div className="rounded-xl bg-blue-500/10 p-3 text-blue-500"><Icon size={28} /></div>
            <button type="button" onClick={onClose} aria-label="Close details" className="rounded-full p-2 transition hover:bg-slate-500/10"><X size={22} /></button>
          </div>

          <p className="text-xs font-bold uppercase tracking-wider text-blue-500">
            {project.category} · {project.year}
          </p>
          <h2 id="project-title" className="mt-3 text-2xl font-bold md:text-3xl">{project.title}</h2>
          <p className={`mt-5 whitespace-pre-line leading-8 ${dark ? 'text-slate-400' : 'text-slate-600'}`}>
            {project.details || project.description}
          </p>

          {project.images?.length > 0 && (
            <div className="mt-8">
              <h3 className="font-bold">Project Gallery</h3>
              <p className={`mt-1 text-xs ${dark ? 'text-slate-500' : 'text-slate-400'}`}>Click an image to view it in full size.</p>
              <div className="mt-4 grid gap-4 sm:grid-cols-2">
                {project.images.map((image, index) => (
                  <motion.button
                    key={image.id}
                    type="button"
                    onClick={() => setSelectedImage(image)}
                    whileHover={shouldReduceMotion ? undefined : { y: -3 }}
                    className="group overflow-hidden rounded-xl border border-slate-500/10 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
                  >
                    <img src={image.publicUrl} alt={image.alt_text || project.title} loading="lazy" className="aspect-video w-full object-cover transition duration-500 group-hover:scale-105" />
                    <div className="bg-black/70 px-3 py-2 text-xs text-white transition group-hover:bg-blue-700">View image {index + 1}</div>
                  </motion.button>
                ))}
              </div>
            </div>
          )}

          <h3 className="mt-8 font-bold">Technologies Used</h3>
          <div className="mt-4 flex flex-wrap gap-2">
            {(project.technologies || []).map((tech) => (
              <span key={tech} className="rounded-lg bg-blue-500/10 px-3 py-2 text-xs font-medium text-blue-500">{tech}</span>
            ))}
          </div>

          {project.files?.length > 0 && (
            <div className="mt-8">
              <h3 className="font-bold">Project Files & Documents</h3>
              <div className="mt-4 space-y-3">
                {project.files.map((file) => (
                  <div key={file.id} className={`flex flex-wrap items-center justify-between gap-3 rounded-xl border p-4 ${dark ? 'border-white/10 bg-white/[0.03]' : 'border-slate-200 bg-slate-50'}`}>
                    <div className="flex items-center gap-3">
                      <div className="rounded-lg bg-blue-500/10 p-2 text-blue-500"><Download size={19} /></div>
                      <span className="text-sm font-medium">{file.file_name}</span>
                    </div>
                    {file.downloadUrl ? (
                      <a href={file.downloadUrl} download={file.file_name} target="_blank" rel="noopener noreferrer" className="text-sm font-semibold text-blue-500 hover:underline">Download</a>
                    ) : (
                      <span className="text-xs text-slate-500">File unavailable</span>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          <button type="button" onClick={onClose} className="mt-9 w-full rounded-xl bg-blue-600 py-3 font-semibold text-white transition hover:bg-blue-700">Close Details</button>
        </motion.div>
      </motion.div>

      <AnimatePresence>
        {selectedImage && (
          <motion.div
            initial={shouldReduceMotion ? false : { opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={shouldReduceMotion ? undefined : { opacity: 0 }}
            className="fixed inset-0 z-[200] flex items-center justify-center bg-black/95 p-4 backdrop-blur-sm"
            onClick={() => setSelectedImage(null)}
          >
            <button type="button" onClick={() => setSelectedImage(null)} aria-label="Close enlarged image" className="absolute right-5 top-5 rounded-full bg-white/10 p-3 text-white transition hover:bg-white/20"><X size={25} /></button>
            {project.images.length > 1 && (
              <>
                <button type="button" onClick={(event) => { event.stopPropagation(); changeImage(-1) }} className="absolute left-5 top-1/2 -translate-y-1/2 rounded-full bg-white/10 px-5 py-3 text-2xl text-white transition hover:bg-white/25" aria-label="Previous image">‹</button>
                <button type="button" onClick={(event) => { event.stopPropagation(); changeImage(1) }} className="absolute right-5 top-1/2 -translate-y-1/2 rounded-full bg-white/10 px-5 py-3 text-2xl text-white transition hover:bg-white/25" aria-label="Next image">›</button>
                <div className="absolute bottom-6 left-1/2 -translate-x-1/2 rounded-full bg-white/10 px-4 py-2 text-sm text-white">{selectedImageIndex + 1} / {project.images.length}</div>
              </>
            )}
            <motion.img
              key={selectedImage.id}
              initial={shouldReduceMotion ? false : { opacity: 0, scale: 0.97 }}
              animate={{ opacity: 1, scale: 1 }}
              src={selectedImage.publicUrl}
              alt={selectedImage.alt_text || project.title}
              className="max-h-[90vh] max-w-full rounded-lg object-contain"
              onClick={(event) => event.stopPropagation()}
            />
          </motion.div>
        )}
      </AnimatePresence>
    </>
  )
}

function ScrollUtilities({ dark }) {
  const [progress, setProgress] = useState(0)
  const [showTop, setShowTop] = useState(false)
  const shouldReduceMotion = useReducedMotion()

  useEffect(() => {
    const updateScroll = () => {
      const scrollable = document.documentElement.scrollHeight - window.innerHeight
      const nextProgress = scrollable > 0 ? (window.scrollY / scrollable) * 100 : 0
      setProgress(Math.min(100, Math.max(0, nextProgress)))
      setShowTop(window.scrollY > 560)
    }
    updateScroll()
    window.addEventListener('scroll', updateScroll, { passive: true })
    window.addEventListener('resize', updateScroll)
    return () => {
      window.removeEventListener('scroll', updateScroll)
      window.removeEventListener('resize', updateScroll)
    }
  }, [])

  return (
    <>
      <div className="pointer-events-none fixed inset-x-0 top-0 z-[120] h-[2px] bg-transparent" aria-hidden="true">
        <motion.div className="h-full origin-left bg-gradient-to-r from-blue-500 via-cyan-400 to-indigo-500" style={{ width: `${progress}%` }} />
      </div>
      <AnimatePresence>
        {showTop && (
          <motion.button
            type="button"
            initial={shouldReduceMotion ? false : { opacity: 0, y: 12, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={shouldReduceMotion ? undefined : { opacity: 0, y: 10, scale: 0.9 }}
            onClick={() => window.scrollTo({ top: 0, behavior: shouldReduceMotion ? 'auto' : 'smooth' })}
            aria-label="Back to top"
            className={`fixed bottom-6 right-6 z-[90] flex h-12 w-12 items-center justify-center rounded-full border shadow-xl transition hover:-translate-y-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 ${dark ? 'border-white/10 bg-[#17243b] text-white hover:bg-blue-600' : 'border-slate-200 bg-white text-slate-800 hover:bg-blue-600 hover:text-white'}`}
          >
            <ArrowUp size={19} />
          </motion.button>
        )}
      </AnimatePresence>
    </>
  )
}

export default function App() {
  const [dark, setDark] = useState(true)
  const [selectedProject, setSelectedProject] = useState(null)
  const [siteData, setSiteData] = useState(null)
  const [dataLoading, setDataLoading] = useState(true)
  const [dataError, setDataError] = useState('')

 useEffect(() => {
  async function loadData() {
    try {
      const data = await getPublicData()



      setSiteData(data)
    } catch (error) {
      console.error('Gagal mengambil data website:', error)
      setDataError(error.message || 'Gagal memuat data website.')
    } finally {
      setDataLoading(false)
    }
  }

  loadData()
}, [])

  return (
    <div className={`min-h-screen transition-colors duration-300 ${dark ? 'bg-[#0b1120] text-white' : 'bg-white text-slate-900'}`}>
      <Navbar dark={dark} setDark={setDark} />
      <ScrollUtilities dark={dark} />

      <main>
        <Hero
          dark={dark}
          profile={siteData?.profile}
          skillCategories={siteData?.skillCategories || []}
        />
     <About
  dark={dark}
  about={siteData?.about}
  educations={siteData?.educations || []}
/>

<CV
  dark={dark}
  cv={siteData?.cv}
  experiences={siteData?.experiences || []}
  certifications={siteData?.certifications || []}
/>
        <Skills
  dark={dark}
  skills={siteData?.skills || []}
  skillCategories={siteData?.skillCategories || []}
/>

<Portfolio
  dark={dark}
  onSelect={setSelectedProject}
  portfolios={siteData?.portfolios || []}
  portfolioCategories={siteData?.portfolioCategories || []}
  images={siteData?.images || []}
  files={siteData?.files || []}
/>

<Certifications
  dark={dark}
  certifications={siteData?.certifications || []}
/>

<Contact dark={dark} profile={siteData?.profile} />
      </main>

      {(dataLoading || dataError) && (
  <div className={`fixed bottom-5 right-5 z-[300] max-w-sm rounded-xl px-4 py-3 text-sm text-white shadow-lg ${
    dataError ? 'bg-red-600' : 'bg-blue-600'
  }`}>
    {dataError
      ? `Gagal memuat data: ${dataError}`
      : 'Memuat data website...'}
  </div>
)}
      <AnimatePresence>
        {selectedProject && (
          <ProjectModal
            project={selectedProject}
            onClose={() => setSelectedProject(null)}
            dark={dark}
          />
        )}
      </AnimatePresence>
    </div>
  )
}

