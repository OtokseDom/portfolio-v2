import { useRef, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { ArrowUpRight, ChevronLeft, ChevronRight, Images, Lock, Star } from 'lucide-react'
import { PROJECTS } from '../utils/data'
import type { Project } from '../utils/data'
import { renderRich } from '../utils/text'
import { fadeUpVariants, staggerContainerVariants } from '../hooks/useScrollAnimation'
import { SectionHeading } from './ui/SectionHeading'
import { GalleryModal } from './GalleryModal'

interface GalleryState {
  project: number
  shot: number
}

/**
 * PROJECTS — one featured full-width build with a screenshot carousel,
 * followed by the flagship university and capstone projects. Cards lift,
 * shift their border to accent, gain a hard shadow, and the placeholder
 * photo snaps to color on hover. Every card opens a screenshot gallery.
 */
export function Projects() {
  const [gallery, setGallery] = useState<GalleryState | null>(null)
  const featuredIndex = PROJECTS.findIndex((project) => project.featured)

  const openGallery = (project: number, shot = 0) => setGallery({ project, shot })

  return (
    <section id="projects" className="bg-fog py-24">
      <div className="mx-auto max-w-7xl px-4 md:px-8">
        <SectionHeading
          index="03"
          title="Projects"
          sub="Shipped, led, and defended. Every card carries its impact."
        />

        <motion.div
          variants={staggerContainerVariants}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, amount: 0.1 }}
        >
          {featuredIndex !== -1 && (
            <FeaturedProjectCard
              project={PROJECTS[featuredIndex]}
              onOpenGallery={(shot = 0) => openGallery(featuredIndex, shot)}
            />
          )}

          <motion.div
            variants={staggerContainerVariants}
            className="mt-8 grid gap-8 md:grid-cols-2 xl:grid-cols-4"
          >
            {PROJECTS.map((project, i) =>
              project.featured ? null : (
                <ProjectCard key={project.title} project={project} onOpenGallery={() => openGallery(i)} />
              ),
            )}
          </motion.div>
        </motion.div>
      </div>

      {/* Screenshot gallery */}
      <AnimatePresence>
        {gallery !== null && (
          <GalleryModal
            key={PROJECTS[gallery.project].title}
            project={PROJECTS[gallery.project]}
            initialIndex={gallery.shot}
            onClose={() => setGallery(null)}
          />
        )}
      </AnimatePresence>
    </section>
  )
}

/* ── Featured card ──────────────────────────────────────────────── */

function FeaturedProjectCard({
  project,
  onOpenGallery,
}: {
  project: Project
  onOpenGallery: (shot?: number) => void
}) {
  const trackRef = useRef<HTMLDivElement>(null)
  const [active, setActive] = useState(0)
  const total = project.screenshots.length

  const slideStep = () => {
    const track = trackRef.current
    const slide = track?.firstElementChild as HTMLElement | null
    return slide ? slide.offsetWidth + 12 : track?.clientWidth ?? 0
  }

  const scrollBySlide = (dir: 1 | -1) => {
    trackRef.current?.scrollBy({ left: dir * slideStep(), behavior: 'smooth' })
  }

  const handleScroll = () => {
    const track = trackRef.current
    const step = slideStep()
    if (!track || step <= 0) return
    setActive(Math.min(total - 1, Math.round(track.scrollLeft / step)))
  }

  return (
    <motion.article
      variants={fadeUpVariants}
      className="relative border-4 border-ink bg-paper shadow-brutal-accent-lg"
    >
      {/* Featured banner */}
      <header className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 border-b-4 border-ink bg-accent px-5 py-3 text-paper sm:px-8">
        <p className="flex items-center gap-2 font-heading text-[11px] font-extrabold uppercase tracking-[0.25em]">
          <Star size={14} strokeWidth={3} fill="currentColor" /> Featured Build
        </p>
        <p className="font-mono text-[11px] tracking-widest text-paper/90">
          {project.year} · {project.role}
        </p>
      </header>

      <div className="grid gap-8 p-5 sm:p-6 md:p-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)] lg:items-start">
        {/* Copy + links */}
        <div className="flex min-w-0 flex-col">
          <h3 className="font-heading text-2xl font-extrabold uppercase leading-[1.08] sm:text-3xl xl:text-4xl">
            {project.title}
          </h3>

          <ul className="mt-4 list-none space-y-2.5">
            {project.impact.map((line) => (
              <li key={line} className="flex gap-2.5 text-[13px] leading-relaxed text-neutral-700 sm:text-sm">
                <span aria-hidden className="mt-[7px] h-1.5 w-1.5 shrink-0 bg-accent" />
                <span>{renderRich(line)}</span>
              </li>
            ))}
          </ul>

          <div className="mt-4 flex flex-wrap gap-1.5">
            {project.tags.map((tag) => (
              <span key={tag} className="border-2 border-ink px-1.5 py-0.5 font-mono text-[10px] font-medium text-ink">
                {tag}
              </span>
            ))}
          </div>

          <div className="mt-6">
            <p className="font-mono text-[10px] tracking-[0.25em] text-neutral-500">LIVE DEMOS</p>
            <div className="mt-2 flex flex-col gap-2">
              {project.demos?.map((demo) => (
                <a
                  key={demo.url}
                  href={demo.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-between gap-2 border-4 border-ink bg-ink px-4 py-2.5 font-heading text-xs font-extrabold uppercase tracking-widest text-paper transition-colors duration-200 hover:border-accent hover:bg-accent"
                >
                  <span>{demo.label}</span>
                  <ArrowUpRight size={16} className="shrink-0" />
                </a>
              ))}
            </div>
          </div>
        </div>

        {/* Screenshot carousel */}
        <div className="min-w-0">
          <div className="flex items-center justify-between gap-3 border-4 border-b-0 border-ink bg-fog px-3 py-2">
            <p className="font-heading text-[10px] font-extrabold uppercase tracking-[0.2em]">Product Tour</p>
            <div className="flex items-center gap-2">
              <span className="font-mono text-[10px] tracking-widest text-neutral-600">
                {String(active + 1).padStart(2, '0')} / {String(total).padStart(2, '0')}
              </span>
              <button
                type="button"
                onClick={() => scrollBySlide(-1)}
                aria-label="Previous screenshot"
                className="grid h-7 w-7 cursor-pointer place-items-center border-2 border-ink bg-paper text-ink transition-colors hover:bg-ink hover:text-paper"
              >
                <ChevronLeft size={15} />
              </button>
              <button
                type="button"
                onClick={() => scrollBySlide(1)}
                aria-label="Next screenshot"
                className="grid h-7 w-7 cursor-pointer place-items-center border-2 border-ink bg-paper text-ink transition-colors hover:bg-ink hover:text-paper"
              >
                <ChevronRight size={15} />
              </button>
            </div>
          </div>

          <div
            ref={trackRef}
            onScroll={handleScroll}
            className="scrollbar-hide flex snap-x snap-mandatory gap-3 overflow-x-auto overscroll-x-contain border-4 border-ink bg-ink p-3"
          >
            {project.screenshots.map((src, i) => (
              <button
                key={src}
                type="button"
                onClick={() => onOpenGallery(i)}
                aria-label={`Open screenshot ${i + 1} of ${total}`}
                className="group/slide relative aspect-[16/10] w-[92%] shrink-0 snap-start overflow-hidden border-2 border-paper/30 bg-black p-0 sm:w-[72%] lg:w-[88%]"
              >
                <img
                  src={src}
                  alt={`${project.title} screenshot ${i + 1} of ${total}`}
                  loading="lazy"
                  className="h-full w-full object-cover object-top transition-transform duration-500 group-hover/slide:scale-[1.03]"
                />
                <span className="absolute left-2 top-2 border border-paper bg-ink/85 px-1.5 py-0.5 font-mono text-[10px] tracking-widest text-paper">
                  {String(i + 1).padStart(2, '0')}
                </span>
                <span className="absolute inset-0 grid place-items-center bg-ink/0 opacity-0 transition-all duration-300 group-hover/slide:bg-ink/30 group-hover/slide:opacity-100">
                  <span className="border-2 border-paper bg-paper px-2 py-1 font-heading text-[10px] font-extrabold uppercase tracking-widest text-ink">
                    Enlarge
                  </span>
                </span>
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={() => onOpenGallery(active)}
            className="mt-3 inline-flex w-full cursor-pointer items-center justify-between gap-2 border-4 border-ink bg-paper px-4 py-2.5 font-heading text-xs font-extrabold uppercase tracking-widest text-ink transition-colors duration-200 hover:bg-ink hover:text-paper"
          >
            View Full Screenshot Gallery <Images size={16} />
          </button>
        </div>
      </div>
    </motion.article>
  )
}

/* ── Card ───────────────────────────────────────────────────────── */

function ProjectCard({ project, onOpenGallery }: { project: Project; onOpenGallery: () => void }) {
  return (
    <motion.article
      variants={fadeUpVariants}
      className="group flex flex-col border-4 border-ink bg-paper transition-all duration-300 hover:-translate-y-1 hover:border-accent hover:shadow-brutal"
    >
      {/* Image + status badge */}
      <button
        type="button"
        onClick={onOpenGallery}
        aria-label={`Open ${project.title} screenshot gallery`}
        className="relative block w-full cursor-pointer overflow-hidden border-b-4 border-ink p-0 text-left"
      >
        <img
          src={project.image}
          alt={project.imageAlt}
          loading="lazy"
          className={`h-44 w-full object-cover grayscale transition-all duration-500 group-hover:scale-105 xl:h-40 ${project.monochrome ? "" : "group-hover:grayscale-0"}`}
        />
        {/* hover affordance for the gallery */}
        <span className="absolute inset-0 grid place-items-center bg-ink/0 opacity-0 transition-all duration-300 group-hover:bg-ink/40 group-hover:opacity-100">
          <span className="flex items-center gap-2 border-2 border-paper bg-paper px-3 py-1.5 font-heading text-[11px] font-extrabold uppercase tracking-widest text-ink">
            <Images size={14} /> Screenshots
          </span>
        </span>
        <span
          className={`absolute left-3 top-3 border-2 border-ink px-2 py-1 font-heading text-[10px] font-bold uppercase tracking-[0.15em] ${project.badgeClass}`}
        >
          {project.status}
        </span>
      </button>

      {/* Body */}
      <div className="flex grow flex-col p-5">
        <p className="font-mono text-[11px] tracking-widest text-neutral-500">
          {project.year} · {project.role}
        </p>
        <h3 className="mt-2 font-heading text-lg font-extrabold uppercase leading-tight">{project.title}</h3>

        <ul className="mt-3 list-none space-y-2">
          {project.impact.map((line) => (
            <li key={line} className="flex gap-2.5 text-[13px] leading-relaxed text-neutral-700">
              <span aria-hidden className="mt-[7px] h-1.5 w-1.5 shrink-0 bg-accent" />
              <span>{renderRich(line)}</span>
            </li>
          ))}
        </ul>

        <div className="mt-4 flex flex-wrap gap-1.5">
          {project.tags.map((tag) => (
            <span key={tag} className="border-2 border-ink px-1.5 py-0.5 font-mono text-[10px] font-medium text-ink">
              {tag}
            </span>
          ))}
        </div>

        {/* Actions */}
        <div className="mt-auto grid gap-2 pt-5">
          {project.link ? (
            <a
              href={project.link}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-between gap-2 border-4 border-ink bg-paper px-4 py-2.5 font-heading text-xs font-extrabold uppercase tracking-widest text-ink transition-colors duration-200 hover:bg-ink hover:text-paper"
            >
              View Project Repo <ArrowUpRight size={16} />
            </a>
          ) : (
            <button
              type="button"
              disabled
              aria-disabled="true"
              title="This repository is private"
              className="inline-flex cursor-not-allowed select-none items-center justify-between gap-2 border-4 border-ink bg-paper px-4 py-2.5 font-heading text-xs font-extrabold uppercase tracking-widest text-neutral-400"
            >
              Project Repo Is Private <Lock size={16} />
            </button>
          )}
          <button
            type="button"
            onClick={onOpenGallery}
            className="inline-flex cursor-pointer items-center justify-between gap-2 border-4 border-ink bg-fog px-4 py-2.5 font-heading text-xs font-extrabold uppercase tracking-widest text-ink transition-colors duration-200 hover:bg-ink hover:text-paper"
          >
            Screenshots <Images size={16} />
          </button>
        </div>
      </div>
    </motion.article>
  )
}
