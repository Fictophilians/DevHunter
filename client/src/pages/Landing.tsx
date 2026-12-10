import { ArrowDown, ArrowRight } from 'lucide-react'
import type { CSSProperties } from 'react'
import { useEffect } from 'react'
import { Link } from 'react-router-dom'
import { DashboardSpecimen } from '../components/landing/DashboardSpecimen'
import { FaqSection } from '../components/landing/FaqSection'
import { SectionHeader } from '../components/landing/SectionHeader'
import { SiteFooter } from '../components/landing/SiteFooter'
import { StatusFeatureRow } from '../components/landing/StatusFeatureRow'
import { WorkflowRow } from '../components/landing/WorkflowRow'
import { Navbar } from '../components/layout/Navbar'
import { Reveal } from '../components/ui/Reveal'
import { useAuth } from '../lib/auth'
import { buttonClass } from '../lib/button'

/** Cover blocks arrive in reading order; the 40ms step lives in CSS. */
const step = (index: number) => ({ '--i': index }) as CSSProperties

export function Landing() {
  const { user } = useAuth()

  /*
   * The page renders on the client, so the browser looks for the fragment
   * before the section exists and opens at the cover instead. One instant
   * scroll after mount lands on the section (in-page anchor clicks still
   * travel via the smooth-scroll CSS); the dispatched scroll event lets the
   * header progress, active-section marker, and reveals read the new position.
   */
  useEffect(() => {
    const id = window.location.hash.slice(1)
    if (!id) return
    const target = document.getElementById(id)
    if (!target) return
    target.scrollIntoView({ block: 'start', behavior: 'instant' })
    window.dispatchEvent(new Event('scroll'))
  }, [])

  return (
    <div id="atas" className="min-h-screen bg-canvas text-ink">
      <a
        href="#konten"
        className="sr-only rounded-[var(--radius-control)] bg-action px-4 py-2 text-sm font-medium text-action-ink focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50"
      >
        Langsung ke konten
      </a>

      <Navbar />

      <main id="konten" tabIndex={-1} className="focus:outline-none">
        {/*
          The hero is the cover of the same document the app is: a mono meta
          row, the claim, then a numbered specimen. No trust badges and no
          second button — the panel is the proof.
        */}
        <section className="border-b border-line">
          <div className="mx-auto max-w-[1200px] px-4 sm:px-6">
            <div
              className="cover-enter flex items-baseline border-b border-line py-3"
              style={step(0)}
            >
              <p className="mono-label flex items-center gap-2 text-ink-muted">
                <span className="h-1.5 w-1.5 shrink-0 bg-ink" aria-hidden="true" />
                00 / Pelacak lamaran
              </p>
            </div>

            <div className="grid grid-cols-1 items-center gap-10 py-12 sm:py-16 lg:grid-cols-12 lg:gap-0">
              <div className="min-w-0 lg:col-span-5 lg:pr-10">
                <h1
                  className="cover-enter max-w-[26ch] text-balance text-4xl font-semibold text-ink sm:text-display"
                  style={step(1)}
                >
                  Berhenti menebak lamaran mana yang masih hidup.
                </h1>

                <p
                  className="cover-enter mt-5 max-w-[52ch] text-[15px] leading-relaxed text-ink-secondary"
                  style={step(2)}
                >
                  Catat posisi, perbarui status interview, dan pantau progres lamaranmu di satu
                  tempat.
                </p>

                <div
                  className="cover-enter mt-8 flex flex-wrap items-center gap-x-6 gap-y-3"
                  style={step(3)}
                >
                  {user ? (
                    <Link to="/app" className={buttonClass('primary')}>
                      Buka dashboard
                      <ArrowRight className="h-4 w-4" aria-hidden="true" />
                    </Link>
                  ) : (
                    <>
                      <Link to="/register" className={buttonClass('primary')}>
                        Mulai gratis
                        <ArrowRight className="h-4 w-4" aria-hidden="true" />
                      </Link>
                      <a
                        href="#cara-kerja"
                        className="inline-flex min-h-10 items-center gap-1.5 text-sm font-medium text-ink transition-ui hover:text-ink-secondary"
                      >
                        Lihat cara kerja
                        <ArrowDown className="h-3.5 w-3.5" aria-hidden="true" />
                      </a>
                    </>
                  )}
                </div>

                <p
                  className="cover-enter mono-label mt-8 flex flex-wrap items-center gap-x-2 gap-y-1 text-ink-muted"
                  style={step(4)}
                >
                  <span>Satu baris per lamaran</span>
                  <span aria-hidden="true">·</span>
                  <span>Empat status</span>
                  <span aria-hidden="true">·</span>
                  <span>Angka dihitung sendiri</span>
                </p>
              </div>

              <div
                className="cover-enter min-w-0 lg:col-span-7 lg:border-l lg:border-line lg:pl-10"
                style={step(5)}
              >
                <div className="mb-4 flex items-baseline justify-between gap-3 border-b border-line pb-2">
                  <span className="mono-label text-ink-muted">Fig. 01</span>
                  <span className="mono-label text-ink-muted">Dashboard</span>
                </div>
                <DashboardSpecimen />
              </div>
            </div>
          </div>
        </section>

        <section id="fitur" aria-labelledby="fitur-heading" className="scroll-mt-16">
          <Reveal className="mx-auto max-w-[1200px] px-4 py-14 sm:px-6 sm:py-16">
            <SectionHeader
              index="01"
              headingId="fitur-heading"
              title="Empat status, selalu berlabel"
              description="Warna membantu memindai dengan cepat, label dan angka yang memastikan. Status ditolak pun tetap tercatat — riwayatmu tidak hilang diam-diam."
            />
            <div className="mt-8">
              <StatusFeatureRow />
            </div>
          </Reveal>
        </section>

        <section
          id="cara-kerja"
          aria-labelledby="cara-kerja-heading"
          className="scroll-mt-16 border-t border-line bg-surface"
        >
          <Reveal className="mx-auto max-w-[1200px] px-4 py-14 sm:px-6 sm:py-16">
            <SectionHeader
              index="02"
              headingId="cara-kerja-heading"
              title="Tiga langkah, tanpa onboarding"
              description="Tidak ada tur produk. Begitu akun dibuat, kamu langsung bisa mencatat lamaran pertama."
            />
            <div className="mt-8">
              <WorkflowRow />
            </div>
          </Reveal>
        </section>

        <section id="faq" aria-labelledby="faq-heading" className="scroll-mt-16 border-t border-line">
          <Reveal className="mx-auto max-w-[1200px] px-4 py-14 sm:px-6 sm:py-16">
            <SectionHeader
              index="03"
              headingId="faq-heading"
              title="Pertanyaan yang sering muncul"
              description="Jawaban singkat soal harga, keamanan data, dan cara mencatat — tanpa yang perlu dibaca dua kali."
            />
            <div className="mt-8">
              <FaqSection />
            </div>
          </Reveal>
        </section>

        <section aria-labelledby="cta-heading" className="border-t border-line bg-sunken">
          <Reveal className="mx-auto flex max-w-[1200px] flex-col gap-6 px-4 py-12 sm:flex-row sm:items-center sm:justify-between sm:px-6 sm:py-14">
            <div>
              <h2 id="cta-heading" className="text-xl font-semibold tracking-[-0.02em] text-ink">
                Rapikan catatan lamaranmu sekarang.
              </h2>
              <p className="mt-1.5 text-sm text-ink-secondary">
                Cukup isi perusahaan dan posisi untuk memulai.
              </p>
            </div>
            <Link to={user ? '/app' : '/register'} className={buttonClass('primary')}>
              {user ? 'Buka dashboard' : 'Buat akun gratis'}
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </Reveal>
        </section>
      </main>

      <SiteFooter signedIn={Boolean(user)} />
    </div>
  )
}
