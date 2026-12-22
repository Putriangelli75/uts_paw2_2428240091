import { useCallback, useEffect, useMemo, useState } from 'react'
import { ApiError, errorMessage, request } from './lib/api'
import './App.css'

const TOKEN_KEY = 'kebun-kita-token'
const EMPTY_BIBIT = {
  kodeBibit: '',
  namaTanaman: '',
  stok: '',
  jenis: '',
  media: '',
  penyiraman: '',
  kebunId: '',
}

function routePath() {
  return window.location.pathname
}

function usePath() {
  const [path, setPath] = useState(routePath)

  useEffect(() => {
    const syncPath = () => setPath(routePath())
    window.addEventListener('popstate', syncPath)
    return () => window.removeEventListener('popstate', syncPath)
  }, [])

  const navigate = useCallback((nextPath, replace = false) => {
    if (replace) window.history.replaceState({}, '', nextPath)
    else window.history.pushState({}, '', nextPath)
    setPath(nextPath)
  }, [])

  return [path, navigate]
}

function Brand({ compact = false }) {
  return (
    <div className={`brand${compact ? ' brand-compact' : ''}`}>
      <span className="brand-mark" aria-hidden="true">k</span>
      <span>Kebun<span className="brand-light">Kita</span></span>
    </div>
  )
}

function Alert({ children, onClose }) {
  if (!children) return null
  return (
    <div className="alert" role="alert">
      <span>{children}</span>
      {onClose && (
        <button className="alert-close" type="button" onClick={onClose} aria-label="Tutup pesan">
          ×
        </button>
      )}
    </div>
  )
}

function AuthPage({ mode, navigate, onAuthenticated }) {
  const isRegister = mode === 'register'
  const [form, setForm] = useState({ name: '', email: '', password: '' })
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  const update = (event) => {
    setForm((current) => ({ ...current, [event.target.name]: event.target.value }))
    setError('')
  }

  const submit = async (event) => {
    event.preventDefault()
    setBusy(true)
    setError('')
    try {
      const result = await request(`/auth/${isRegister ? 'register' : 'login'}`, {
        method: 'POST',
        body: form,
      })
      onAuthenticated(result)
    } catch (submitError) {
      setError(errorMessage(submitError))
    } finally {
      setBusy(false)
    }
  }

  return (
    <main className="auth-page">
      <div className="auth-aside">
        <Brand />
        <div className="auth-message">
          <span className="eyebrow eyebrow-light">TUMBUH BERSAMA</span>
          <h1>Rawat kebun,<br />nikmati hasilnya.</h1>
          <p>Catat setiap bibit dan kelola kebunmu dengan lebih mudah.</p>
          <div className="auth-illustration" aria-hidden="true">
            <span className="sun" />
            <span className="hill hill-back" />
            <span className="hill hill-front" />
            <span className="plant plant-one">♧</span>
            <span className="plant plant-two">♧</span>
            <span className="plant plant-three">♧</span>
          </div>
        </div>
        <span className="aside-note">Dibuat untuk kebun yang lebih teratur.</span>
      </div>

      <section className="auth-panel">
        <div className="auth-panel-top"><Brand compact /></div>
        <div className="auth-card">
          <span className="eyebrow">{isRegister ? 'MULAI PERJALANANMU' : 'SELAMAT DATANG KEMBALI'}</span>
          <h2>{isRegister ? 'Buat akun baru' : 'Masuk ke akunmu'}</h2>
          <p className="muted">
            {isRegister ? 'Buat akun untuk mulai mengelola kebun.' : 'Masuk untuk melihat kebun dan inventarismu.'}
          </p>
          <Alert onClose={() => setError('')}>{error}</Alert>
          <form className="form-stack auth-form" onSubmit={submit}>
            {isRegister && (
              <label className="field">
                <span>Nama lengkap</span>
                <input
                  autoComplete="name"
                  maxLength="80"
                  minLength="2"
                  name="name"
                  onChange={update}
                  placeholder="Nama kamu"
                  required
                  value={form.name}
                />
              </label>
            )}
            <label className="field">
              <span>Email</span>
              <input
                autoComplete="email"
                maxLength="254"
                name="email"
                onChange={update}
                placeholder="nama@email.com"
                required
                type="email"
                value={form.email}
              />
            </label>
            <label className="field">
              <span>Kata sandi</span>
              <input
                autoComplete={isRegister ? 'new-password' : 'current-password'}
                maxLength="128"
                minLength={isRegister ? 8 : undefined}
                name="password"
                onChange={update}
                placeholder={isRegister ? 'Minimal 8 karakter' : 'Masukkan kata sandi'}
                required
                type="password"
                value={form.password}
              />
            </label>
            <button className="button button-primary button-wide" disabled={busy} type="submit">
              {busy ? 'Mohon tunggu...' : isRegister ? 'Daftar sekarang' : 'Masuk'}
              {!busy && <span aria-hidden="true">→</span>}
            </button>
          </form>
          <p className="auth-switch">
            {isRegister ? 'Sudah punya akun?' : 'Belum punya akun?'}{' '}
            <button
              className="text-button"
              onClick={() => navigate(isRegister ? '/login' : '/register')}
              type="button"
            >
              {isRegister ? 'Masuk di sini' : 'Daftar gratis'}
            </button>
          </p>
          <p className="auth-footnote">Dengan melanjutkan, data kebunmu disimpan dengan aman.</p>
        </div>
      </section>
    </main>
  )
}

function Loading({ label = 'Memuat data...' }) {
  return (
    <div className="loading-state" role="status">
      <span className="spinner" />
      <span>{label}</span>
    </div>
  )
}

function EmptyState({ title, description, action }) {
  return (
    <div className="empty-state">
      <span className="empty-icon" aria-hidden="true">✳</span>
      <h3>{title}</h3>
      <p>{description}</p>
      {action}
    </div>
  )
}

function PageHeading({ eyebrow, title, description, action }) {
  return (
    <div className="page-heading">
      <div>
        <span className="eyebrow">{eyebrow}</span>
        <h1>{title}</h1>
        <p>{description}</p>
      </div>
      {action}
    </div>
  )
}

function Icon({ name }) {
  const paths = {
    overview: <><rect x="3" y="3" width="7" height="7" rx="1" /><rect x="14" y="3" width="7" height="7" rx="1" /><rect x="3" y="14" width="7" height="7" rx="1" /><rect x="14" y="14" width="7" height="7" rx="1" /></>,
    seed: <><path d="M12 20c0-6 2-9 8-11-1 6-4 9-8 9" /><path d="M12 20c0-6-2-9-8-11 1 6 4 9 8 9" /><path d="M12 20v-8" /></>,
    garden: <><path d="M3 20h18" /><path d="M5 20v-7l7-4 7 4v7" /><path d="M9 20v-4h6v4" /><path d="M12 9V4" /><path d="M12 5c0-2 2-3 4-2-1 2-2 3-4 3" /></>,
    search: <><circle cx="11" cy="11" r="7" /><path d="m20 20-4-4" /></>,
    refresh: <><path d="M20 7v5h-5" /><path d="M4 17v-5h5" /><path d="M5.5 9A7 7 0 0 1 18 6l2 6" /><path d="M18.5 15A7 7 0 0 1 6 18l-2-6" /></>,
    plus: <><path d="M12 5v14" /><path d="M5 12h14" /></>,
    edit: <><path d="m15 5 4 4" /><path d="m4 20 4.5-1 11-11a2.1 2.1 0 0 0-3-3l-11 11z" /></>,
    trash: <><path d="M3 6h18" /><path d="M8 6V4h8v2" /><path d="m19 6-1 14H6L5 6" /><path d="M10 11v5M14 11v5" /></>,
    logout: <><path d="M10 17l5-5-5-5" /><path d="M15 12H3" /><path d="M12 3h6a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-6" /></>,
    close: <><path d="m18 6-12 12M6 6l12 12" /></>,
  }

  return (
    <svg aria-hidden="true" className="icon" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.7" viewBox="0 0 24 24">
      {paths[name]}
    </svg>
  )
}

function Sidebar({ path, navigate, user, onLogout }) {
  const links = [
    { path: '/', label: 'Ringkasan', icon: 'overview' },
    { path: '/bibit', label: 'Inventaris bibit', icon: 'seed' },
    { path: '/kebun', label: 'Kebun', icon: 'garden' },
  ]

  return (
    <aside className="sidebar">
      <Brand />
      <div className="workspace-label">WORKSPACE</div>
      <nav className="side-nav" aria-label="Navigasi utama">
        {links.map((link) => (
          <button
            aria-current={path === link.path ? 'page' : undefined}
            className={`nav-link${path === link.path ? ' active' : ''}`}
            key={link.path}
            onClick={() => navigate(link.path)}
            type="button"
          >
            <Icon name={link.icon} />
            <span>{link.label}</span>
            {link.path === '/bibit' && <span className="nav-dot" />}
          </button>
        ))}
      </nav>
      <div className="sidebar-bottom">
        <div className="help-card">
          <span className="help-leaf">✳</span>
          <strong>Selangkah demi selangkah</strong>
          <p>Catat kebun dan bibit agar semua tumbuh teratur.</p>
        </div>
        <div className="profile">
          <div className="avatar">{(user?.name || 'K').slice(0, 1).toUpperCase()}</div>
          <div className="profile-copy">
            <strong>{user?.name || 'Pengguna'}</strong>
            <span>{user?.email}</span>
          </div>
          <button className="icon-button logout-button" onClick={onLogout} title="Keluar" type="button">
            <Icon name="logout" />
          </button>
        </div>
      </div>
    </aside>
  )
}

function MobileNav({ path, navigate }) {
  const links = [
    { path: '/', label: 'Ringkasan', icon: 'overview' },
    { path: '/bibit', label: 'Bibit', icon: 'seed' },
    { path: '/kebun', label: 'Kebun', icon: 'garden' },
  ]

  return (
    <nav aria-label="Navigasi utama" className="mobile-nav">
      {links.map((link) => (
        <button
          aria-current={path === link.path ? 'page' : undefined}
          className={`mobile-nav-link${path === link.path ? ' active' : ''}`}
          key={link.path}
          onClick={() => navigate(link.path)}
          type="button"
        >
          <Icon name={link.icon} />
          <span>{link.label}</span>
        </button>
      ))}
    </nav>
  )
}

function StatCard({ label, value, note, icon }) {
  return (
    <article className="stat-card">
      <span className="stat-icon"><Icon name={icon} /></span>
      <span className="stat-label">{label}</span>
      <strong className="stat-value">{value}</strong>
      <span className="stat-note">{note}</span>
    </article>
  )
}

function Dashboard({ bibit, kebun, loading, error, onRetry, navigate }) {
  const totalStok = bibit.data.reduce((sum, item) => sum + (Number(item.stok) || 0), 0)
  const recent = [...bibit.data].slice(0, 5)

  return (
    <>
      <PageHeading
        description="Pantau kebun dan persediaan bibitmu hari ini."
        eyebrow="RINGKASAN"
        title="Selamat datang di kebunmu"
        action={<button className="button button-secondary" onClick={onRetry} type="button"><Icon name="refresh" /> Perbarui</button>}
      />
      {error && <Alert>{error}</Alert>}
      {loading ? <Loading /> : (
        <>
          <section className="stats-grid" aria-label="Statistik kebun">
            <StatCard icon="seed" label="Catatan bibit" note="Tersedia di inventaris" value={bibit.total} />
            <StatCard icon="overview" label="Stok halaman terbaru" note="Jumlah dari bibit yang ditampilkan" value={totalStok.toLocaleString('id-ID')} />
            <StatCard icon="garden" label="Kebun terdaftar" note="Lokasi penanaman" value={kebun.length} />
          </section>
          <section className="content-card recent-card">
            <div className="card-heading">
              <div><h2>Bibit terbaru</h2><p>Beberapa catatan dari inventarismu</p></div>
              <button className="text-button" onClick={() => navigate('/bibit')} type="button">Lihat inventaris <span aria-hidden="true">→</span></button>
            </div>
            {recent.length === 0 ? (
              <EmptyState
                action={<button className="button button-primary" onClick={() => navigate('/bibit')} type="button">Tambah bibit <Icon name="plus" /></button>}
                description="Catat bibit pertama agar inventarismu mulai terbentuk."
                title="Belum ada bibit"
              />
            ) : (
              <div className="table-wrap">
                <table>
                  <thead><tr><th>Nama tanaman</th><th>Kode</th><th>Jenis</th><th>Stok</th><th>Kebun</th></tr></thead>
                  <tbody>{recent.map((item) => <BibitRow item={item} kebun={kebun} key={item._id} />)}</tbody>
                </table>
              </div>
            )}
          </section>
          <section className="tip-banner">
            <span className="tip-sparkle">✳</span>
            <div><strong>Setiap tanaman punya cerita.</strong><p>Catat cara perawatan agar bibitmu mendapat perhatian yang tepat.</p></div>
            <button className="button button-light" onClick={() => navigate('/bibit')} type="button">Kelola bibit <span aria-hidden="true">→</span></button>
          </section>
        </>
      )}
    </>
  )
}

function resolveGardenName(item, gardens) {
  const relationId = typeof item.kebunId === 'object' ? item.kebunId?._id : item.kebunId
  if (!relationId) return null
  return gardens.find((garden) => garden._id === relationId)?.nama
    || item.kebunId?.nama
    || null
}

function BibitRow({ item, kebun, onEdit, onDelete }) {
  const gardenName = resolveGardenName(item, kebun)
  return (
    <tr>
      <td><div className="plant-cell"><span className="plant-avatar">♧</span><strong>{item.namaTanaman}</strong></div></td>
      <td><span className="code-pill">{item.kodeBibit}</span></td>
      <td><span className="type-pill">{item.jenis}</span></td>
      <td><strong className="stock-value">{Number(item.stok).toLocaleString('id-ID')}</strong></td>
      <td>{gardenName || <span className="muted">Belum dipilih</span>}</td>
      {onEdit && <td className="row-actions">
        <button className="icon-button" onClick={() => onEdit(item)} title={`Edit ${item.namaTanaman}`} type="button"><Icon name="edit" /></button>
        <button className="icon-button danger-icon" onClick={() => onDelete(item)} title={`Hapus ${item.namaTanaman}`} type="button"><Icon name="trash" /></button>
      </td>}
    </tr>
  )
}

function BibitForm({ item, kebun, busy, onClose, onSubmit }) {
  const [form, setForm] = useState(() => item ? {
    kodeBibit: item.kodeBibit || '',
    namaTanaman: item.namaTanaman || '',
    stok: String(item.stok ?? ''),
    jenis: item.jenis || '',
    media: item.perawatan?.media || '',
    penyiraman: item.perawatan?.penyiraman || '',
    kebunId: typeof item.kebunId === 'object' ? item.kebunId?._id || '' : item.kebunId || '',
  } : EMPTY_BIBIT)

  const update = (event) => setForm((current) => ({ ...current, [event.target.name]: event.target.value }))
  const submit = (event) => {
    event.preventDefault()
    const payload = {
      kodeBibit: form.kodeBibit.trim(),
      namaTanaman: form.namaTanaman.trim(),
      stok: Number(form.stok),
      jenis: form.jenis.trim(),
      perawatan: { media: form.media.trim(), penyiraman: form.penyiraman.trim() },
      kebunId: form.kebunId || null,
    }
    onSubmit(payload)
  }

  return (
    <div className="modal-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget) onClose() }}>
      <section aria-labelledby="bibit-form-title" aria-modal="true" className="modal-card" role="dialog">
        <div className="modal-heading">
          <div><span className="eyebrow">{item ? 'PERBARUI CATATAN' : 'TAMBAH KE INVENTARIS'}</span><h2 id="bibit-form-title">{item ? 'Edit bibit' : 'Bibit baru'}</h2></div>
          <button aria-label="Tutup dialog" className="icon-button" onClick={onClose} type="button"><Icon name="close" /></button>
        </div>
        <form className="form-stack" onSubmit={submit}>
          <div className="form-grid">
            <label className="field"><span>Kode bibit</span><input autoFocus maxLength="60" onChange={update} name="kodeBibit" placeholder="Contoh: BBT-001" required value={form.kodeBibit} /></label>
            <label className="field"><span>Nama tanaman</span><input maxLength="100" onChange={update} name="namaTanaman" placeholder="Contoh: Tomat cherry" required value={form.namaTanaman} /></label>
            <label className="field"><span>Jumlah stok</span><input min="0" onChange={update} name="stok" placeholder="0" required type="number" value={form.stok} /></label>
            <label className="field"><span>Jenis</span><input maxLength="60" onChange={update} name="jenis" placeholder="Sayur, buah, bunga..." required value={form.jenis} /></label>
            <label className="field"><span>Media tanam</span><input onChange={update} name="media" placeholder="Contoh: Tanah humus" value={form.media} /></label>
            <label className="field"><span>Penyiraman</span><input onChange={update} name="penyiraman" placeholder="Contoh: Setiap pagi" value={form.penyiraman} /></label>
            <label className="field field-full"><span>Lokasi kebun <small>Opsional</small></span>
              <select onChange={update} name="kebunId" value={form.kebunId}>
                <option value="">Belum ditentukan</option>
                {kebun.map((garden) => <option key={garden._id} value={garden._id}>{garden.nama} · {garden.kode}</option>)}
              </select>
            </label>
          </div>
          <div className="modal-actions">
            <button className="button button-secondary" onClick={onClose} type="button">Batal</button>
            <button className="button button-primary" disabled={busy} type="submit">{busy ? 'Menyimpan...' : item ? 'Simpan perubahan' : 'Tambah bibit'}</button>
          </div>
        </form>
      </section>
    </div>
  )
}

function BibitPage({ bibit, kebun, loading, error, page, setPage, onRetry, onCreate, onEdit, onDelete, saving }) {
  const [query, setQuery] = useState('')
  const filtered = useMemo(() => bibit.data.filter((item) => {
    const value = `${item.namaTanaman} ${item.kodeBibit} ${item.jenis}`.toLowerCase()
    return value.includes(query.trim().toLowerCase())
  }), [bibit.data, query])
  const totalPages = Math.max(1, bibit.totalPages)

  return (
    <>
      <PageHeading
        action={<button className="button button-primary" onClick={onCreate} type="button"><Icon name="plus" /> Tambah bibit</button>}
        description="Catat stok, jenis, dan perawatan setiap tanaman."
        eyebrow="INVENTARIS"
        title="Inventaris bibit"
      />
      {error && <Alert>{error}</Alert>}
      <section className="content-card inventory-card">
        <div className="toolbar">
          <div className="result-count"><strong>{bibit.total}</strong> bibit tercatat</div>
          <div className="toolbar-actions">
            <label className="search-field">
              <Icon name="search" />
              <input aria-label="Cari bibit di halaman ini" onChange={(event) => setQuery(event.target.value)} placeholder="Cari di halaman ini..." value={query} />
              {query && <button aria-label="Hapus pencarian" className="search-clear" onClick={() => setQuery('')} type="button">×</button>}
            </label>
            <button aria-label="Perbarui inventaris" className="icon-button" onClick={onRetry} title="Perbarui inventaris" type="button"><Icon name="refresh" /></button>
          </div>
        </div>
        {loading ? <Loading label="Memuat inventaris..." /> : filtered.length === 0 ? (
          <EmptyState
            action={query ? <button className="button button-secondary" onClick={() => setQuery('')} type="button">Hapus pencarian</button> : <button className="button button-primary" onClick={onCreate} type="button"><Icon name="plus" /> Tambah bibit pertama</button>}
            description={query ? 'Coba kata kunci lain.' : 'Tambahkan catatan bibit agar stok dan perawatannya mudah dipantau.'}
            title={query ? 'Bibit tidak ditemukan di halaman ini' : 'Belum ada inventaris'}
          />
        ) : (
          <>
            <div className="table-wrap">
              <table>
                <thead><tr><th>Nama tanaman</th><th>Kode</th><th>Jenis</th><th>Stok</th><th>Kebun</th><th><span className="visually-hidden">Aksi</span></th></tr></thead>
                <tbody>{filtered.map((item) => <BibitRow item={item} kebun={kebun} key={item._id} onDelete={onDelete} onEdit={onEdit} />)}</tbody>
              </table>
            </div>
            <div className="pagination">
              <span>Halaman {bibit.page} dari {totalPages}</span>
              <div>
                <button className="button button-secondary button-small" disabled={page <= 1 || loading} onClick={() => setPage((value) => Math.max(1, value - 1))} type="button">Sebelumnya</button>
                <button className="button button-secondary button-small" disabled={page >= totalPages || loading} onClick={() => setPage((value) => Math.min(totalPages, value + 1))} type="button">Berikutnya</button>
              </div>
            </div>
          </>
        )}
      </section>
      {saving && <div className="saving-indicator" role="status"><span className="spinner spinner-small" /> Menyimpan perubahan...</div>}
    </>
  )
}

function GardenForm({ item, busy, error, onClose, onSubmit }) {
  const [form, setForm] = useState(() => ({ kode: item?.kode || '', nama: item?.nama || '' }))
  const [validationError, setValidationError] = useState('')
  const update = (event) => {
    setForm((current) => ({ ...current, [event.target.name]: event.target.value }))
    setValidationError('')
  }
  const submit = (event) => {
    event.preventDefault()
    const payload = { kode: form.kode.trim(), nama: form.nama.trim() }
    if (!payload.kode || !payload.nama) {
      setValidationError('Kode dan nama kebun wajib diisi.')
      return
    }
    setValidationError('')
    onSubmit(payload)
  }

  return (
    <div className="modal-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget) onClose() }}>
      <section aria-labelledby="garden-form-title" aria-modal="true" className="modal-card modal-card-narrow" role="dialog">
        <div className="modal-heading">
          <div><span className="eyebrow">{item ? 'PERBARUI LOKASI' : 'TAMBAH LOKASI'}</span><h2 id="garden-form-title">{item ? 'Edit kebun' : 'Kebun baru'}</h2></div>
          <button aria-label="Tutup dialog" className="icon-button" onClick={onClose} type="button"><Icon name="close" /></button>
        </div>
        {validationError || error ? <Alert>{validationError || error}</Alert> : null}
        <form className="form-stack" onSubmit={submit}>
          <label className="field"><span>Kode kebun</span><input autoFocus maxLength="60" onChange={update} name="kode" placeholder="Contoh: KBN-01" required value={form.kode} /></label>
          <label className="field"><span>Nama kebun</span><input maxLength="100" onChange={update} name="nama" placeholder="Contoh: Kebun Belakang" required value={form.nama} /></label>
          <div className="modal-actions">
            <button className="button button-secondary" onClick={onClose} type="button">Batal</button>
            <button className="button button-primary" disabled={busy} type="submit">{busy ? 'Menyimpan...' : item ? 'Simpan perubahan' : 'Simpan kebun'}</button>
          </div>
        </form>
      </section>
    </div>
  )
}

function GardenPage({ kebun, loading, error, onRetry, onCreate, onEdit, busy }) {
  return (
    <>
      <PageHeading
        action={<button className="button button-primary" onClick={onCreate} type="button"><Icon name="plus" /> Tambah kebun</button>}
        description="Daftar lokasi untuk menata penanaman bibitmu."
        eyebrow="LOKASI"
        title="Kebunmu"
      />
      {error && <Alert>{error}</Alert>}
      <section className="content-card garden-section">
        <div className="card-heading">
          <div><h2>Semua kebun</h2><p>{kebun.length} lokasi terdaftar</p></div>
          <button className="icon-button" onClick={onRetry} title="Perbarui daftar" type="button"><Icon name="refresh" /></button>
        </div>
        {loading ? <Loading label="Memuat daftar kebun..." /> : kebun.length === 0 ? (
          <EmptyState
            action={<button className="button button-primary" onClick={onCreate} type="button"><Icon name="plus" /> Tambah kebun pertama</button>}
            description="Tambahkan lokasi kebun sebelum mencatat penanaman."
            title="Belum ada kebun"
          />
        ) : (
          <div className="garden-grid">
            {kebun.map((garden, index) => (
              <article className="garden-card" key={garden._id}>
                <div className={`garden-art garden-art-${index % 4}`} aria-hidden="true">
                  <span className="garden-art-sun" />
                  <span className="garden-art-leaf leaf-a">♧</span>
                  <span className="garden-art-leaf leaf-b">♧</span>
                </div>
                <div className="garden-card-copy">
                  <div className="garden-card-heading">
                    <span className="code-pill">{garden.kode}</span>
                    <button aria-label={`Edit kebun ${garden.nama}`} className="icon-button" onClick={() => onEdit(garden)} title={`Edit kebun ${garden.nama}`} type="button"><Icon name="edit" /></button>
                  </div>
                  <h3>{garden.nama}</h3>
                  <p>{garden.createdAt ? `Terdaftar ${new Date(garden.createdAt).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' })}` : 'Lokasi penanaman'}</p>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>
      {busy && <div className="saving-indicator" role="status"><span className="spinner spinner-small" /> Menyimpan kebun...</div>}
      <section className="tip-banner tip-banner-soft">
        <span className="tip-sparkle">✳</span>
        <div><strong>Hubungkan bibit ke lokasi kebun.</strong><p>Lokasi yang dibuat akan muncul saat kamu menambahkan atau mengedit bibit.</p></div>
      </section>
    </>
  )
}

function App() {
  const [path, navigate] = usePath()
  const [initialToken] = useState(() => window.localStorage.getItem(TOKEN_KEY) || '')
  const [authStatus, setAuthStatus] = useState(initialToken ? 'checking' : 'guest')
  const [token, setToken] = useState(initialToken)
  const [user, setUser] = useState(null)
  const [authMessage, setAuthMessage] = useState('')
  const [bibit, setBibit] = useState({ data: [], total: 0, page: 1, totalPages: 1 })
  const [kebun, setKebun] = useState([])
  const [dataLoading, setDataLoading] = useState(false)
  const [dataError, setDataError] = useState('')
  const [page, setPage] = useState(1)
  const [dialog, setDialog] = useState(null)
  const [saving, setSaving] = useState(false)
  const [gardenBusy, setGardenBusy] = useState(false)
  const [gardenError, setGardenError] = useState('')

  const logout = useCallback((message = '') => {
    window.localStorage.removeItem(TOKEN_KEY)
    setToken('')
    setUser(null)
    setAuthStatus('guest')
    setAuthMessage(message)
    setDialog(null)
    navigate('/login', true)
  }, [navigate])

  useEffect(() => {
    let active = true
    if (!initialToken) return undefined

    request('/auth/me', { token: initialToken })
      .then((result) => {
        if (!active) return
        setUser(result.user)
        setAuthStatus('authenticated')
      })
      .catch((error) => {
        if (!active) return
        if (error instanceof ApiError && error.status === 401) {
          window.localStorage.removeItem(TOKEN_KEY)
          setAuthMessage('Sesi berakhir. Silakan masuk kembali.')
        } else {
          setAuthMessage(errorMessage(error))
        }
        setAuthStatus('guest')
      })

    return () => { active = false }
  }, [initialToken])

  useEffect(() => {
    if (authStatus === 'guest' && !['/login', '/register'].includes(path)) {
      navigate('/login', true)
    }
    if (authStatus === 'authenticated' && ['/login', '/register'].includes(path)) {
      navigate('/', true)
    }
  }, [authStatus, navigate, path])

  const loadData = useCallback(async (requestedPage = 1) => {
    if (!token) return
    setDataLoading(true)
    setDataError('')
    try {
      const [bibitResult, kebunResult] = await Promise.all([
        request(`/bibit?page=${requestedPage}&limit=10&sort=-createdAt`, { token }),
        request('/kebun', { token }),
      ])
      setBibit(bibitResult)
      setKebun(kebunResult)
    } catch (error) {
      if (error instanceof ApiError && error.status === 401) {
        logout('Sesi berakhir. Silakan masuk kembali.')
      } else {
        setDataError(errorMessage(error))
      }
    } finally {
      setDataLoading(false)
    }
  }, [logout, token])

  useEffect(() => {
    if (authStatus !== 'authenticated') return undefined
    let active = true
    const timer = window.setTimeout(() => {
      if (active) loadData(page)
    }, 0)
    return () => {
      active = false
      window.clearTimeout(timer)
    }
  }, [authStatus, loadData, page])

  const authenticate = (result) => {
    window.localStorage.setItem(TOKEN_KEY, result.token)
    setToken(result.token)
    setUser(result.user)
    setAuthStatus('authenticated')
    setAuthMessage('')
    setPage(1)
    navigate('/', true)
  }

  const saveBibit = async (payload) => {
    setSaving(true)
    setDataError('')
    try {
      if (dialog.item) {
        await request(`/bibit/${dialog.item._id}`, { token, method: 'PUT', body: payload })
      } else {
        await request('/bibit', { token, method: 'POST', body: payload })
      }
      setDialog(null)
      await loadData(dialog.item ? page : 1)
      if (!dialog.item) setPage(1)
    } catch (error) {
      if (error instanceof ApiError && error.status === 401) logout('Sesi berakhir. Silakan masuk kembali.')
      else setDataError(errorMessage(error))
    } finally {
      setSaving(false)
    }
  }

  const deleteBibit = async (item) => {
    if (!window.confirm(`Hapus bibit "${item.namaTanaman}"? Tindakan ini tidak dapat dibatalkan.`)) return
    setDataError('')
    try {
      await request(`/bibit/${item._id}`, { token, method: 'DELETE' })
      const nextPage = bibit.data.length === 1 && page > 1 ? page - 1 : page
      if (nextPage !== page) setPage(nextPage)
      else await loadData(page)
    } catch (error) {
      if (error instanceof ApiError && error.status === 401) logout('Sesi berakhir. Silakan masuk kembali.')
      else setDataError(errorMessage(error))
    }
  }

  const saveGarden = async (payload) => {
    setGardenBusy(true)
    setGardenError('')
    try {
      if (dialog.item) {
        await request(`/kebun/${dialog.item._id}`, { token, method: 'PUT', body: payload })
      } else {
        await request('/kebun', { token, method: 'POST', body: payload })
      }
      setDialog(null)
      setGardenError('')
      await loadData(page)
    } catch (error) {
      if (error instanceof ApiError && error.status === 401) logout('Sesi berakhir. Silakan masuk kembali.')
      else setGardenError(errorMessage(error))
    } finally {
      setGardenBusy(false)
    }
  }

  if (authStatus === 'checking') {
    return <main className="startup-loading"><Brand /><Loading label="Memeriksa sesi..." /></main>
  }

  if (authStatus === 'guest') {
    const mode = path === '/register' ? 'register' : 'login'
    return (
      <>
        {authMessage && <div className="auth-global-message"><Alert>{authMessage}</Alert></div>}
        <AuthPage mode={mode} navigate={navigate} onAuthenticated={authenticate} />
      </>
    )
  }

  const validPath = ['/', '/bibit', '/kebun'].includes(path)
  if (!validPath) navigate('/', true)

  return (
    <div className="app-shell">
      <Sidebar navigate={navigate} onLogout={() => logout()} path={path} user={user} />
      <main className="main-panel">
        <header className="mobile-header">
          <Brand compact />
          <button className="button button-secondary button-small" onClick={() => logout()} type="button"><Icon name="logout" /> Keluar</button>
        </header>
        <MobileNav navigate={navigate} path={path} />
        <div className="page-content">
          {path === '/' && <Dashboard bibit={bibit} error={dataError} kebun={kebun} loading={dataLoading} navigate={navigate} onRetry={() => loadData(page)} />}
          {path === '/bibit' && (
            <BibitPage
              bibit={bibit}
              error={dataError}
              kebun={kebun}
              loading={dataLoading}
              onCreate={() => setDialog({ type: 'bibit' })}
              onDelete={deleteBibit}
              onEdit={(item) => setDialog({ type: 'bibit', item })}
              onRetry={() => loadData(page)}
              page={page}
              saving={saving}
              setPage={setPage}
            />
          )}
          {path === '/kebun' && <GardenPage
            busy={gardenBusy}
            error={dataError}
            kebun={kebun}
            loading={dataLoading}
            onCreate={() => { setGardenError(''); setDialog({ type: 'garden' }) }}
            onEdit={(item) => { setGardenError(''); setDialog({ type: 'garden', item }) }}
            onRetry={() => loadData(page)}
          />}
          <footer className="app-footer"><span>© {new Date().getFullYear()} KebunKita</span><span>Rawat yang tumbuh, catat yang berharga.</span></footer>
        </div>
      </main>
      {dialog?.type === 'bibit' && <BibitForm busy={saving} item={dialog.item} kebun={kebun} onClose={() => setDialog(null)} onSubmit={saveBibit} />}
      {dialog?.type === 'garden' && <GardenForm
        busy={gardenBusy}
        error={gardenError}
        item={dialog.item}
        onClose={() => { setDialog(null); setGardenError('') }}
        onSubmit={saveGarden}
      />}
    </div>
  )
}

export default App
