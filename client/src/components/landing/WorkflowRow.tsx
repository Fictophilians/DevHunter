const steps = [
  {
    title: 'Catat',
    body: 'Simpan perusahaan, posisi, tanggal melamar, dan tautan lowongan dalam satu baris.',
  },
  {
    title: 'Perbarui',
    body: 'Ubah status langsung dari tabel. Applied, interview, offer, atau ditolak.',
  },
  {
    title: 'Baca',
    body: 'Lihat laju delapan minggu dan tingkat respons tanpa menghitung manual.',
  },
]

export function WorkflowRow() {
  return (
    <ol className="grid grid-cols-1 gap-px overflow-hidden rounded-[var(--radius-panel)] border border-line bg-line sm:grid-cols-3">
      {steps.map((step, index) => (
        <li key={step.title} className="min-w-0 bg-surface p-6 transition-ui hover:bg-sunken/60">
          <p className="mono-label text-ink-muted">{String(index + 1).padStart(2, '0')}</p>
          <h3 className="mt-3 text-base font-semibold text-ink">{step.title}</h3>
          <p className="mt-1.5 text-sm leading-relaxed text-ink-secondary">{step.body}</p>
        </li>
      ))}
    </ol>
  )
}
