import { useState } from 'react';
import { FormField } from '../components/common/Ui';

export default function AuthPage({ onSubmit, busy }) {
  const [mode, setMode] = useState('login');
  const [form, setForm] = useState({ name: '', email: '', password: '', mobile: '', address: '', postalCode: '' });
  const change = (event) => setForm((current) => ({ ...current, [event.target.name]: event.target.value }));

  return (
    <section className="auth-page">
      <div className="auth-story">
        <span className="eyebrow">Your Cartly account</span><h1>A smoother way to shop.</h1>
        <p>Save your cart, follow every order, and complete checkout through one secure account.</p>
        <ul><li>Live product availability</li><li>Fast, secure checkout</li><li>Clear order status</li></ul>
      </div>
      <div className="auth-card">
        <div className="auth-tabs">
          <button type="button" className={mode === 'login' ? 'active' : ''} onClick={() => setMode('login')}>Sign in</button>
          <button type="button" className={mode === 'register' ? 'active' : ''} onClick={() => setMode('register')}>Create account</button>
        </div>
        <form onSubmit={(event) => { event.preventDefault(); onSubmit(mode, form); }}>
          <div className="form-intro"><h2>{mode === 'login' ? 'Welcome back' : 'Join Cartly'}</h2><p>{mode === 'login' ? 'Enter your details to continue.' : 'A few details and you are ready to shop.'}</p></div>
          {mode === 'register' && <FormField label="Full name" name="name" value={form.name} onChange={change} placeholder="Your full name" required />}
          <FormField label="Email address" name="email" value={form.email} onChange={change} type="email" placeholder="you@example.com" required />
          <FormField label="Password" name="password" value={form.password} onChange={change} type="password" placeholder={mode === 'register' ? 'At least 8 characters' : 'Your password'} minLength={mode === 'register' ? 8 : undefined} required />
          {mode === 'register' && <><div className="form-row"><FormField label="Mobile" name="mobile" value={form.mobile} onChange={change} placeholder="+91 98765 43210" required /><FormField label="Postal code" name="postalCode" value={form.postalCode} onChange={change} placeholder="560001" required /></div><FormField label="Delivery address" name="address" value={form.address} onChange={change} placeholder="Street, city, state" required /></>}
          <button className="button-primary full-width" disabled={busy}>{busy ? 'Please wait...' : mode === 'login' ? 'Sign in' : 'Create my account'}</button>
          <p className="form-note">Admin? Sign in with the seed administrator credentials configured in your <code>.env</code> file.</p>
        </form>
      </div>
    </section>
  );
}
