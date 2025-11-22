import { useState } from 'react'
import './App.css'

export default function App() {
  // --- SIMULASI BACKEND (DATABASE) ---
  const [db, setDb] = useState({
    'admin': { pass: '123', data: [{ id: 1, nama: 'Admin', nim: '001', hp: '081', goldar: 'A', gender: 'L' }] }
  });

  // --- STATE APLIKASI ---
  const [view, setView] = useState('login'); // login, register, forgot_check, forgot_reset, home
  const [user, setUser] = useState(''); // User yang sedang login
  const [input, setInput] = useState({ user: '', pass: '' }); // Form Auth
  const [form, setForm] = useState({ nama: '', nim: '', hp: '', goldar: '', gender: '' }); // Form Data
  const [filter, setFilter] = useState(''); // Filter Goldar

  // --- LOGIC AUTHENTICATION ---
  const handleAuth = (action) => {
    const { user: u, pass: p } = input;
    if (!u && action !== 'logout') return alert('Username wajib diisi!');

    const acts = {
      login: () => db[u]?.pass === p ? (setUser(u), setView('home'), setInput({user:'', pass:''})) : alert('Salah username/password!'),
      register: () => db[u] ? alert('Username sudah ada!') : (setDb({...db, [u]:{pass:p, data:[]}}), alert('Akun dibuat! Login sekarang.'), setView('login')),
      checkUser: () => db[u] ? setView('forgot_reset') : alert('Username tidak ditemukan!'),
      resetPass: () => p ? (setDb({...db, [u]:{...db[u], pass:p}}), alert('Sandi berhasil diubah!'), setView('login')) : alert('Masukkan sandi baru!'),
      logout: () => { setUser(''); setView('login'); setInput({user:'', pass:''}); }
    };
    acts[action]();
  };

  // --- LOGIC DATA (CRUD) ---
  const handleData = (action, id = null) => {
    const myData = db[user].data;
    if (action === 'add') {
      if (!form.nama || !form.goldar) return alert('Data tidak lengkap!');
      setDb({ ...db, [user]: { ...db[user], data: [...myData, { ...form, id: Date.now() }] } });
      setForm({ nama: '', nim: '', hp: '', goldar: '', gender: '' });
    } else if (action === 'del') {
      setDb({ ...db, [user]: { ...db[user], data: myData.filter(d => d.id !== id) } });
    }
  };

  // Data Filtered
  const list = user ? (filter ? db[user].data.filter(d => d.goldar === filter) : db[user].data) : [];

  return (
    <div className="app">
      {view !== 'home' ? (
        /* --- AUTH CARD (LOGIN / REGISTER / FORGOT) --- */
        <div className="card auth">
          <h2>
            {view === 'login' ? '🔒 Masuk' : view === 'register' ? '📝 Daftar' : '🔑 Lupa Sandi'}
          </h2>

          {/* Input Username (Selalu muncul kecuali reset pass tahap 2) */}
          <input placeholder="Username" readOnly={view === 'forgot_reset'} value={input.user} onChange={e => setInput({ ...input, user: e.target.value })} />

          {/* Input Password (Muncul di Login, Register, & Reset Pass Tahap 2) */}
          {view !== 'forgot_check' && (
            <input type="password" placeholder={view === 'forgot_reset' ? 'Password Baru' : 'Password'} value={input.pass} onChange={e => setInput({ ...input, pass: e.target.value })} />
          )}

          {/* Tombol Aksi Dinamis */}
          <button onClick={() => handleAuth(view === 'forgot_check' ? 'checkUser' : view === 'forgot_reset' ? 'resetPass' : view)}>
            {view === 'login' ? 'Login' : view === 'register' ? 'Buat Akun' : view === 'forgot_check' ? 'Cari Akun' : 'Simpan Sandi'}
          </button>

          {/* Link Navigasi Bawah */}
          <div className="links">
            {view === 'login' && (
              <>
                <p onClick={() => setView('register')}>Belum punya akun? <b>Daftar</b></p>
                <p onClick={() => setView('forgot_check')} className="sm">Lupa Sandi?</p>
              </>
            )}
            {view === 'register' && <p onClick={() => setView('login')}>Sudah punya akun? <b>Login</b></p>}
            {(view === 'forgot_check' || view === 'forgot_reset') && <p onClick={() => { setView('login'); setInput({ user: '', pass: '' }) }}>Batal / Kembali Login</p>}
          </div>
        </div>
      ) : (
        /* --- DASHBOARD HOME --- */
        <div className="dash">
          <header>
            <h1>Halo, {user} 👋</h1>
            <button className="btn-logout" onClick={() => handleAuth('logout')}>Logout ➡</button>
          </header>

          {/* Form Input */}
          <div className="card form-grid">
            <input placeholder="Nama" value={form.nama} onChange={e => setForm({ ...form, nama: e.target.value })} />
            <input placeholder="NIM" value={form.nim} onChange={e => setForm({ ...form, nim: e.target.value })} />
            <input placeholder="HP" value={form.hp} onChange={e => setForm({ ...form, hp: e.target.value })} />
            <select value={form.gender} onChange={e => setForm({ ...form, gender: e.target.value })}><option value="">L/P</option><option>L</option><option>P</option></select>
            <select value={form.goldar} onChange={e => setForm({ ...form, goldar: e.target.value })}><option value="">Gol</option><option>A</option><option>B</option><option>AB</option><option>O</option></select>
            <button className="btn-add" onClick={() => handleData('add')}>+ Tambah</button>
          </div>

          {/* Filter & Table */}
          <div className="filter">
            Filter: <select onChange={e => setFilter(e.target.value)}><option value="">Semua</option><option>A</option><option>B</option><option>AB</option><option>O</option></select>
            <span>({list.length} Data)</span>
          </div>

          <table>
            <thead><tr><th>Nama</th><th>NIM</th><th>Gen</th><th>HP</th><th>Gol</th><th>Aksi</th></tr></thead>
            <tbody>
              {list.map(d => (
                <tr key={d.id}>
                  <td>{d.nama}</td><td>{d.nim}</td><td>{d.gender}</td><td>{d.hp}</td>
                  <td align="center"><span className="tag">{d.goldar}</span></td>
                  <td><button className="btn-del" onClick={() => handleData('del', d.id)}>Hapus</button></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}