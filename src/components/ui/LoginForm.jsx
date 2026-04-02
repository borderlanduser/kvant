import { useState } from 'react';
import { login, register } from '../../api/api';

export default function LoginForm({ onSuccess }) {
  const [mode, setMode]       = useState('login');
  const [form, setForm]       = useState({ username: '', password: '', email: '', role: 'student', grade: '5' });
  const [error, setError]     = useState('');
  const [loading, setLoading] = useState(false);

  const handle = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const submit = async () => {
    setLoading(true);
    setError('');
    let result;
    if (mode === 'login') {
      result = await login(form.username, form.password);
    } else {
      result = await register({
        username:  form.username,
        password:  form.password,
        password2: form.password,
        email:     form.email,
        role:      form.role,
        grade:     form.role === 'student' ? parseInt(form.grade) : null,
      });
    }
    setLoading(false);
    if (result.ok) {
      onSuccess();
    } else {
      const msg = result.data?.detail || result.data?.username?.[0] || result.data?.password?.[0] || 'Ошибка входа';
      setError(msg);
    }
  };

  return (
    <div style={{
      background: 'white', borderRadius: 16, padding: 32,
      maxWidth: 400, margin: '80px auto', boxShadow: '0 8px 32px rgba(0,0,0,0.1)',
    }}>
      <h2 style={{ color: '#2D3436', marginBottom: 24, textAlign: 'center' }}>
        {mode === 'login' ? '👋 Войти в Квант' : '🚀 Регистрация'}
      </h2>

      <input name="username" placeholder="Имя пользователя"
        value={form.username} onChange={handle} style={inputStyle} />

      {mode === 'register' && (
        <>
          <input name="email" placeholder="Email" type="email"
            value={form.email} onChange={handle} style={inputStyle} />

          <select name="role" value={form.role} onChange={handle}
            style={{ ...inputStyle, cursor: 'pointer', background: 'white' }}>
            <option value="student">👨‍🎓 Я ученик</option>
            <option value="parent">👨‍👧 Я родитель</option>
          </select>

          {form.role === 'student' && (
            <select name="grade" value={form.grade} onChange={handle}
              style={{ ...inputStyle, cursor: 'pointer', background: 'white' }}>
              {[5,6,7,8,9].map(g => (
                <option key={g} value={g}>{g} класс</option>
              ))}
            </select>
          )}
        </>
      )}

      <input name="password" placeholder="Пароль" type="password"
        value={form.password} onChange={handle} style={inputStyle} />

      {error && <p style={{ color: '#e74c3c', marginBottom: 12 }}>{error}</p>}

      <button onClick={submit} disabled={loading} style={{
        width: '100%', padding: '12px', background: '#FFA45B',
        border: 'none', borderRadius: 8, color: 'white', fontWeight: 700,
        fontSize: '1rem', cursor: 'pointer', marginBottom: 12,
        opacity: loading ? 0.7 : 1,
      }}>
        {loading ? 'Подождите...' : mode === 'login' ? 'Войти' : 'Зарегистрироваться'}
      </button>

      <p style={{ textAlign: 'center', color: '#636e72', cursor: 'pointer' }}
        onClick={() => { setMode(mode === 'login' ? 'register' : 'login'); setError(''); }}>
        {mode === 'login' ? 'Нет аккаунта? Зарегистрироваться' : 'Уже есть аккаунт? Войти'}
      </p>
    </div>
  );
}

const inputStyle = {
  width: '100%', padding: '10px 12px', marginBottom: 12,
  border: '1px solid #dfe6e9', borderRadius: 8, fontSize: '0.95rem',
  boxSizing: 'border-box',
};