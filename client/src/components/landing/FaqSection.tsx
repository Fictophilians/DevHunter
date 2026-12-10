import { ChevronDown } from 'lucide-react'

const faqs: { question: string; answer: string }[] = [
  {
    question: 'Apakah DevHunter gratis?',
    answer:
      'Ya. Membuat akun dan mencatat lamaran tidak dipungut biaya, dan kamu tidak perlu kartu kredit untuk mulai. Isi perusahaan dan posisi, lamaran pertamamu sudah tercatat.',
  },
  {
    question: 'Apakah data lamaran saya aman?',
    answer:
      'Lamaran hanya bisa dibuka setelah kamu masuk dengan akunmu sendiri. Jaga password-mu tetap unik dan tidak dipakai ulang di layanan lain — itu lapis perlindungan utamanya.',
  },
  {
    question: 'Harus melengkapi semua kolom?',
    answer:
      'Tidak. Perusahaan dan posisi saja sudah cukup untuk mencatat satu lamaran. Tanggal melamar, tautan lowongan, dan catatan boleh kosong, lalu diisi menyusul saat status berubah.',
  },
  {
    question: 'Status apa saja yang tersedia?',
    answer:
      'Empat: Applied, Interview, Offer, dan Rejected. Status bisa diubah langsung dari kartu atau tabel lamaran, dan lamaran yang ditolak tetap tercatat sebagai riwayat — bukan dihapus diam-diam.',
  },
]

/**
 * Native details/accordion: keyboard, screen reader, and no-JS behaviour come
 * from the element itself. The chevron only rotates (transform), and the
 * reduced-motion rule collapses that transition to its end state.
 */
export function FaqSection() {
  return (
    <div className="overflow-hidden rounded-[var(--radius-panel)] border border-line bg-surface">
      {faqs.map((faq) => (
        <details key={faq.question} className="faq-item group border-b border-line last:border-b-0">
          <summary className="flex min-h-10 cursor-pointer list-none items-center justify-between gap-4 px-5 py-4 text-[15px] font-medium text-ink transition-ui hover:bg-sunken/60 hover:text-ink-secondary [&::-webkit-details-marker]:hidden">
            {faq.question}
            <ChevronDown
              className="h-4 w-4 shrink-0 text-ink-muted transition-ui group-open:rotate-180"
              aria-hidden="true"
            />
          </summary>
          <p className="max-w-[68ch] px-5 pb-5 text-sm leading-relaxed text-ink-secondary">
            {faq.answer}
          </p>
        </details>
      ))}
    </div>
  )
}
