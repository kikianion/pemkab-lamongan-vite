import { useEffect } from 'react'

export const LEADERS = {
  bupati: {
    key: 'bupati',
    role: 'Bupati Lamongan',
    period: 'Periode 2025 – 2030',
    name: 'Dr. H. Yuhronur Efendi, M.B.A., M.Ek.',
    nickname: 'Pak Yes',
    birth: 'Karanggeneng, Lamongan, 12 Januari 1968',
    summary:
      'Birokrat karier yang merintis pengabdian di lingkungan Pemerintah Kabupaten Lamongan dari bawah hingga menjabat Sekretaris Daerah, sebelum terpilih menjadi Bupati Lamongan dua periode (2021–2025 dan 2025–2030).',
    education: [
      { level: 'S3', text: 'Doktor Ilmu Administrasi Publik, Universitas Brawijaya (UB) Malang (2015)' },
      { level: 'S2', text: 'Magister Studi Ekonomi Kesehatan (M.Ek.), Universitas Airlangga (2024)' },
      { level: 'S2', text: 'Master of Business Administration (M.B.A.), Universitas Gadjah Mada (2010)' },
      { level: 'S1', text: 'Sarjana Ekonomi (S.E.), Universitas W.R. Supratman (1998)' },
    ],
    career: [
      { period: '2025 – Sekarang', role: 'Bupati Lamongan (Periode Kedua)' },
      { period: '2021 – 2025', role: 'Bupati Lamongan (Periode Pertama)' },
      { period: '2012 – 2020', role: 'Sekretaris Daerah (Sekda) Kabupaten Lamongan' },
      { period: '2012', role: 'Direktur BPR Bank Daerah Lamongan' },
      { period: '2004 – 2012', role: 'Kepala Bidang Anggaran Kabupaten Lamongan' },
      { period: '1999 – 2004', role: 'Kasubag Verifikasi BKBD Kabupaten Lamongan' },
    ],
    organizations: [
      'CEO Persela Lamongan',
      'Ketua Kwarcab Gerakan Pramuka Lamongan',
      'Ketua DP KORPRI Lamongan',
      'Ketua LPTQ Kabupaten Lamongan',
      'Dosen Tetap Universitas Islam Lamongan (Unisla)',
    ],
  },
  wakil: {
    key: 'wakil',
    role: 'Wakil Bupati Lamongan',
    period: 'Periode 2025 – 2030',
    name: 'Dirham Akbar Aksara, S.T., B.Eng., M.Sc.',
    nickname: 'Mas Dirham',
    birth: 'Lamongan, 2 Oktober 1995',
    summary:
      'Pemimpin muda, akademisi lulusan Jerman dan Belanda, serta wirausahawan di sektor peternakan modern, pangan, dan logistik yang kini mengabdi sebagai Wakil Bupati Lamongan periode 2025–2030.',
    education: [
      { level: 'S2', text: 'Master of Science (M.Sc.) Maritime Economics & Logistics, Erasmus University Rotterdam, Belanda' },
      { level: 'S1', text: 'Bachelor of Engineering (B.Eng.), Hochschule Wismar, Jerman' },
      { level: 'S1', text: 'Sarjana Teknik (S.T.) Sistem Perkapalan, Institut Teknologi Sepuluh Nopember (ITS) Surabaya (2017)' },
      { level: 'SMA', text: 'SMA Negeri 5 Surabaya (2013)' },
    ],
    career: [
      { period: '2025 – Sekarang', role: 'Wakil Bupati Lamongan' },
      { period: '2021 – 2025', role: 'Pendiri PT Ternakmart Inovasi Pangan & PT Aksara Nata Nusantara' },
      { period: 'Wirausaha', role: 'Pendiri CV Aksara Sedayu Menjuluk (Peternakan Closed House, Brondong)' },
      { period: 'Korporat', role: 'Business Development, Divisi Digital Banking Bank Jatim' },
    ],
    organizations: [
      'Ketua Umum PBSI Kabupaten Lamongan (2025–2029)',
      'Dewan Penasehat HIPMI Lamongan',
      'Perhimpunan Pelajar Indonesia (PPI) Jerman & Belanda',
      'BEM Fakultas Teknologi Kelautan ITS Surabaya',
    ],
  },
}

export default function LeaderModal({ leader, avatarSrc, displayName, onClose }) {
  useEffect(() => {
    if (!leader) return undefined
    const onKey = (e) => {
      if (e.key === 'Escape') onClose()
    }
    const prevOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    window.addEventListener('keydown', onKey)
    return () => {
      document.body.style.overflow = prevOverflow
      window.removeEventListener('keydown', onKey)
    }
  }, [leader, onClose])

  if (!leader) return null

  const titleName = displayName || leader.name

  return (
    <div
      className="leader-modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="leader-modal-title"
      onClick={onClose}
    >
      <div className="leader-modal" onClick={(e) => e.stopPropagation()}>
        <button
          type="button"
          className="leader-modal-close"
          aria-label="Tutup profil"
          onClick={onClose}
        >
          ✕
        </button>

        <div className="leader-modal-hero">
          <img
            className="leader-modal-avatar"
            src={avatarSrc}
            alt={`${leader.role} — ${titleName}`}
          />
          <div className="leader-modal-head">
            <div className="leader-modal-badges">
              <span className="leader-role">{leader.role}</span>
              <span className="leader-period-badge">{leader.period}</span>
            </div>
            <h2 id="leader-modal-title" className="leader-modal-name">{titleName}</h2>
            <p className="leader-modal-meta">
              <span>{leader.birth}</span>
              {leader.nickname && <span className="leader-meta-dot">•</span>}
              {leader.nickname && <span>Sapaan: {leader.nickname}</span>}
            </p>
          </div>
        </div>

        <div className="leader-modal-body">
          <section className="leader-section">
            <h3>Profil Singkat</h3>
            <p className="leader-summary">{leader.summary}</p>
          </section>

          <section className="leader-section">
            <h3>Riwayat Pendidikan</h3>
            <ul className="leader-edu-list">
              {leader.education.map((edu, idx) => (
                <li key={idx}>
                  <span className="leader-edu-badge">{edu.level}</span>
                  <span>{edu.text}</span>
                </li>
              ))}
            </ul>
          </section>

          <section className="leader-section">
            <h3>Riwayat Karier &amp; Pengabdian</h3>
            <ul className="leader-career-list">
              {leader.career.map((c, idx) => (
                <li key={idx}>
                  <span className="leader-career-period">{c.period}</span>
                  <span className="leader-career-role">{c.role}</span>
                </li>
              ))}
            </ul>
          </section>

          <section className="leader-section">
            <h3>Organisasi &amp; Peran Publik</h3>
            <div className="leader-org-chips">
              {leader.organizations.map((org, idx) => (
                <span key={idx} className="leader-org-chip">{org}</span>
              ))}
            </div>
          </section>
        </div>
      </div>
    </div>
  )
}
