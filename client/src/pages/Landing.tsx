import { ArrowRight } from 'lucide-react'
import { Link } from 'react-router-dom'
import { ProofSection } from '../components/landing/ProofSection'
import { ProductPanel } from '../components/landing/ProductPanel'
import { SectionHeader } from '../components/landing/SectionHeader'
import { SiteFooter } from '../components/landing/SiteFooter'
import { WorkflowRow } from '../components/landing/WorkflowRow'
import { Navbar } from '../components/layout/Navbar'
import { useAuth } from '../lib/auth'
import { buttonClass } from '../lib/button'

export function Landing() {
  const { user } = useAuth()

  return (
    <div id="atas" className="min-h-screen bg-canvas text-ink">
      <Navbar />

      <main>
        <section className="border-b border-line">
          <div className="mx-auto grid max-w-[1200px] items-center gap-10 px-4 py-14 sm:px-6 sm:py-20 lg:grid-cols-12 lg:gap-12">
            <div className="reveal lg:col-span-7">
              <p className="mono-label flex items-center gap-2 text-ink-muted">
                <span className="h-1.5 w-1.5 shrink-0 bg-ink" aria-hidden="true" />
                Pelacak lamaran developer
              </p>

              <h1 className="mt-5 max-w-[19ch] text-4xl font-semibold text-ink sm:text-display">
                Berhenti menebak lamaran mana yang masih hidup.
              </h1>

              <p className="mt-5 max-w-[52ch] text-[15px] leading-relaxed text-ink-secondary">
                Catat posisi, perbarui status interview, dan pantau progres lamaranmu di satu tempat.
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-3">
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
                    <a href="#cara-kerja" className={buttonClass('secondary')}>
                      Lihat cara kerja
                    </a>
                  </>
                )}
              </div>

              <div className="mono-label mt-6 flex flex-wrap gap-x-5 gap-y-1 text-ink-muted">
                <span>Gratis</span>
                <span>Tanpa kartu kredit</span>
                <span>Data terpisah per akun</span>
              </div>
            </div>

            <div className="reveal flex justify-center lg:col-span-5 lg:justify-end">
              <ProductPanel />
            </div>
          </div>
        </section>

        <section id="fitur" aria-labelledby="fitur-heading" className="scroll-mt-16">
          <div className="mx-auto max-w-[1200px] px-4 py-14 sm:px-6 sm:py-16">
            <SectionHeader
              index="01"
              headingId="fitur-heading"
              title="Data dulu, dekorasi belakangan"
              description="Angka dan status harus terbaca dalam satu pandangan, bukan setelah menggulir kartu."
            />
            <div className="reveal mt-8">
              <ProofSection />
            </div>
          </div>
        </section>

        <section
          id="cara-kerja"
          aria-labelledby="cara-kerja-heading"
          className="scroll-mt-16 border-y border-line bg-surface"
        >
          <div className="mx-auto max-w-[1200px] px-4 py-14 sm:px-6 sm:py-16">
            <SectionHeader
              index="02"
              headingId="cara-kerja-heading"
              title="Tiga langkah, tanpa onboarding"
              description="Tidak ada tur produk. Begitu akun dibuat, kamu langsung bisa mencatat lamaran pertama."
            />
            <div className="reveal mt-8">
              <WorkflowRow />
            </div>
          </div>
        </section>

        <section aria-labelledby="cta-heading">
          <div className="reveal mx-auto flex max-w-[1200px] flex-col gap-6 px-4 py-14 sm:flex-row sm:items-center sm:justify-between sm:px-6 sm:py-16">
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
          </div>
        </section>
      </main>

      <SiteFooter signedIn={Boolean(user)} />
    </div>
  )
}
