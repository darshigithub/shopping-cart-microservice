import React, { useState } from 'react';
import { Button, FormField, PasswordField } from '../components/common/Ui';

export default function AuthPage({ onSubmit, busy = false }) {
  const [mode, setMode] = useState('login');
  const [form, setForm] = useState({
    name: '',
    email: '',
    password: '',
    mobile: '',
    address: '',
    postalCode: '',
  });
  const [errors, setErrors] = useState({});

  function handleChange(e) {
    const { name, value } = e.target;
    setForm((curr) => ({ ...curr, [name]: value }));
    if (errors[name]) {
      setErrors((curr) => ({ ...curr, [name]: '' }));
    }
  }

  function validate() {
    const newErrors = {};
    if (!form.email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) {
      newErrors.email = 'Please provide a valid email address.';
    }
    if (!form.password) {
      newErrors.password = 'Password is required.';
    } else if (mode === 'register' && form.password.length < 8) {
      newErrors.password = 'Password must be at least 8 characters long.';
    }

    if (mode === 'register') {
      if (!form.name.trim()) newErrors.name = 'Full name is required.';
      if (!form.mobile.trim()) newErrors.mobile = 'Mobile number is required.';
      if (!form.address.trim()) newErrors.address = 'Delivery address is required.';
      if (!form.postalCode.trim()) newErrors.postalCode = 'Postal code is required.';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  }

  function handleSubmit(e) {
    e.preventDefault();
    if (!validate()) return;
    onSubmit(mode, form);
  }

  return (
    <div className="auth-container">
      <div className="auth-card">
        <div className="auth-header">
          <div className="brand" style={{ justifyContent: 'center', marginBottom: '14px' }}>
            <div className="brand-mark">C</div>
            <span className="brand-name">Cartly</span>
          </div>
          <h1>{mode === 'login' ? 'Welcome Back' : 'Create an Account'}</h1>
          <p>
            {mode === 'login'
              ? 'Sign in to access your cart, place orders, and track fulfillment.'
              : 'Join Cartly to start shopping and receive fast order updates.'}
          </p>
        </div>

        {/* Tab switcher */}
        <div className="auth-tabs" role="tablist">
          <button
            type="button"
            role="tab"
            aria-selected={mode === 'login'}
            className={`auth-tab ${mode === 'login' ? 'active' : ''}`}
            onClick={() => {
              setMode('login');
              setErrors({});
            }}
          >
            Sign In
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={mode === 'register'}
            className={`auth-tab ${mode === 'register' ? 'active' : ''}`}
            onClick={() => {
              setMode('register');
              setErrors({});
            }}
          >
            Register
          </button>
        </div>

        <form onSubmit={handleSubmit} noValidate>
          {mode === 'register' && (
            <FormField
              label="Full Name"
              name="name"
              value={form.name}
              onChange={handleChange}
              placeholder="e.g. Maya Sharma"
              required
              error={errors.name}
            />
          )}

          <FormField
            label="Email Address"
            name="email"
            type="email"
            value={form.email}
            onChange={handleChange}
            placeholder="name@example.com"
            required
            autoComplete="email"
            error={errors.email}
          />

          <PasswordField
            label="Password"
            name="password"
            value={form.password}
            onChange={handleChange}
            placeholder={mode === 'register' ? 'Min. 8 characters' : 'Enter your password'}
            required
            error={errors.password}
            hint={mode === 'register' ? 'Must be at least 8 characters long.' : undefined}
          />

          {mode === 'register' && (
            <>
              <div className="form-row">
                <FormField
                  label="Mobile Number"
                  name="mobile"
                  value={form.mobile}
                  onChange={handleChange}
                  placeholder="+91 98765 43210"
                  required
                  error={errors.mobile}
                />
                <FormField
                  label="Postal Code"
                  name="postalCode"
                  value={form.postalCode}
                  onChange={handleChange}
                  placeholder="560001"
                  required
                  error={errors.postalCode}
                />
              </div>

              <FormField
                label="Delivery Address"
                name="address"
                value={form.address}
                onChange={handleChange}
                placeholder="Street address, apartment or landmark"
                required
                error={errors.address}
              />
            </>
          )}

          <Button
            type="submit"
            variant="primary"
            size="lg"
            className="btn-full"
            loading={busy}
            disabled={busy}
            style={{ marginTop: '10px' }}
          >
            {mode === 'login' ? 'Sign In to Account' : 'Complete Registration'}
          </Button>

          <div className="auth-admin-note">
            <strong>Administrator Access:</strong>
            Use the seed admin credentials configured in your environment to access store operations and fulfillment.
          </div>
        </form>
      </div>
    </div>
  );
}
