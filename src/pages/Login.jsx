import { useState } from 'react';
import { api, setToken } from '../api.js';

export default function Login({ onLogin }) {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  async function submit(e) {
    e.preventDefault();
    setError('');
    setBusy(true);
    try {
      const data = await api('admin-login.php', {
        method: 'POST',
        body: { username: username.trim(), password },
        auth: false,
      });
      setToken(data.token);
      onLogin();
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="mm-login">
      <style>{`
        .mm-login, .mm-login * { box-sizing: border-box; }
        .mm-login {
          min-height: 100vh; width: 100%; position: relative; overflow: hidden;
          display: flex; align-items: center; justify-content: center;
          padding: 42px 24px; color: #20212a;
          background: radial-gradient(ellipse at 12% 12%, rgba(255,255,255,.15), transparent 30%),
                      radial-gradient(ellipse at 90% 88%, rgba(255,112,48,.16), transparent 28%),
                      linear-gradient(128deg, #171b39 0%, #28245a 48%, #4c3478 100%);
          font-family: 'DM Sans', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
        }
        .mm-grid {
          position: absolute; inset: 0; opacity: .12; pointer-events: none;
          background-image: linear-gradient(rgba(255,255,255,.11) 1px, transparent 1px),
                            linear-gradient(90deg, rgba(255,255,255,.11) 1px, transparent 1px);
          background-size: 52px 52px;
          mask-image: linear-gradient(90deg, black, transparent 80%);
        }
        .mm-orb { position: absolute; border: 1px solid rgba(255,255,255,.12); border-radius: 50%; pointer-events: none; }
        .mm-orb-one { width: 520px; height: 520px; top: -280px; right: -130px; box-shadow: 0 0 0 45px rgba(255,255,255,.025), 0 0 0 90px rgba(255,255,255,.02); }
        .mm-orb-two { width: 330px; height: 330px; bottom: -210px; left: -90px; box-shadow: 0 0 0 35px rgba(255,255,255,.025); }
        .mm-shell {
          width: min(1040px, 100%); min-height: 650px; position: relative; z-index: 1;
          display: grid; grid-template-columns: 1fr 0.92fr; overflow: hidden;
          border: 1px solid rgba(255,255,255,.28); border-radius: 28px;
          background: rgba(255,255,255,.94);
          box-shadow: 0 32px 100px rgba(8,10,35,.36), 0 2px 10px rgba(255,255,255,.12) inset;
          backdrop-filter: blur(18px);
        }
        .mm-brand-panel {
          position: relative; min-height: 650px; padding: 42px 46px 30px; overflow: hidden;
          display: flex; flex-direction: column; justify-content: space-between; color: white;
          background: radial-gradient(circle at 12% 85%, rgba(255,105,45,.22), transparent 32%),
                      linear-gradient(145deg, #252653 0%, #39316f 55%, #65418a 100%);
        }
        .mm-brand-panel:after {
          content: ""; position: absolute; width: 390px; height: 390px; right: -220px; bottom: 65px;
          border: 1px solid rgba(255,255,255,.12); border-radius: 50%;
          box-shadow: 0 0 0 35px rgba(255,255,255,.025), 0 0 0 70px rgba(255,255,255,.02);
        }
        .mm-brand-top { display: flex; align-items: center; gap: 13px; position: relative; z-index: 1; }
        .mm-logo {
          width: 48px; height: 48px; display: grid; place-items: center; flex: 0 0 auto;
          border-radius: 15px; color: white; background: linear-gradient(145deg, #ff7a32, #f04b08);
          box-shadow: 0 9px 24px rgba(255,91,23,.3);
        }
        .mm-logo svg { width: 31px; height: 31px; }
        .mm-brand-name { font-family: Manrope, -apple-system, sans-serif; font-size: 18px; font-weight: 700; letter-spacing: -.5px; }
        .mm-brand-name b, .mm-mobile-brand b { color: #ff884e; }
        .mm-brand-copy { position: relative; z-index: 1; margin-top: 35px; }
        .mm-eyebrow { display: inline-flex; align-items: center; gap: 9px; color: #d8d5f0; font-size: 10px; font-weight: 800; letter-spacing: 2px; }
        .mm-eyebrow i { width: 7px; height: 7px; border-radius: 50%; background: #ff7939; box-shadow: 0 0 12px #ff7939; }
        .mm-brand-copy h1 { margin: 22px 0 18px; font: 800 clamp(34px, 4vw, 47px)/1.17 Manrope, -apple-system, sans-serif; letter-spacing: -2px; }
        .mm-brand-copy h1 em { color: #ff9868; font-style: normal; }
        .mm-brand-copy p { max-width: 360px; margin: 0; color: #d0cde5; font-size: 14px; line-height: 1.8; }
        .mm-feature-card {
          position: relative; z-index: 1; display: flex; align-items: center; gap: 14px;
          max-width: 370px; padding: 16px; border: 1px solid rgba(255,255,255,.16);
          border-radius: 17px; background: rgba(255,255,255,.085); backdrop-filter: blur(12px);
        }
        .mm-feature-icon { width: 42px; height: 42px; display: grid; place-items: center; border-radius: 12px; color: #ff9b6e; background: rgba(255,126,67,.16); }
        .mm-feature-icon svg { width: 23px; height: 23px; }
        .mm-feature-card strong, .mm-feature-card span { display: block; }
        .mm-feature-card strong { font-size: 12px; font-weight: 700; }
        .mm-feature-card div:nth-child(2) span { margin-top: 4px; color: #c7c3df; font-size: 11px; }
        .mm-feature-arrow { margin-left: auto; color: #ff9868; font-size: 20px; }
        .mm-brand-footer { position: relative; z-index: 1; display: flex; justify-content: space-between; gap: 12px; color: #aaa6ca; font-size: 9px; font-weight: 700; letter-spacing: 1.2px; }
        .mm-form-panel { padding: 72px 58px 35px; display: flex; flex-direction: column; justify-content: center; background: #fff; }
        .mm-mobile-brand { display: none; }
        .mm-form-heading { margin-bottom: 34px; }
        .mm-welcome { color: #f15b1a; font-size: 10px; font-weight: 800; letter-spacing: 2px; }
        .mm-form-heading h2 { margin: 12px 0 8px; color: #20212a; font: 800 27px/1.25 Manrope, -apple-system, sans-serif; letter-spacing: -.9px; }
        .mm-form-heading p { margin: 0; color: #858590; font-size: 13px; line-height: 1.6; }
        .mm-label { display: block; margin-bottom: 9px; color: #393943; font-size: 12px; font-weight: 700; }
        .mm-input-wrap {
          height: 54px; display: flex; align-items: center; gap: 12px; padding: 0 15px;
          border: 1px solid #e5e5eb; border-radius: 12px; background: #fafafd;
          transition: border .2s, box-shadow .2s, background .2s;
        }
        .mm-input-wrap:focus-within { border-color: #f4773c; background: #fff; box-shadow: 0 0 0 4px rgba(244,119,60,.11); }
        .mm-input-wrap > svg { width: 19px; height: 19px; flex: 0 0 auto; color: #f16a2a; }
        .mm-input-wrap input { min-width: 0; width: 100%; border: 0; outline: 0; color: #262631; background: transparent; font: 500 13px 'DM Sans', sans-serif; }
        .mm-input-wrap input::placeholder { color: #b4b4bf; }
        .mm-input-wrap input:disabled { opacity: 0.6; cursor: not-allowed; }
        .mm-password-label { display: flex; justify-content: space-between; align-items: center; margin-top: 23px; }
        .mm-text-button { margin: 0 0 9px; padding: 0; border: 0; color: #e95c1c; background: none; cursor: pointer; font: 700 11px 'DM Sans', sans-serif; }
        .mm-eye-button { width: 28px; height: 28px; padding: 4px; flex: 0 0 auto; border: 0; color: #92929d; background: transparent; cursor: pointer; transition: color 0.2s; }
        .mm-eye-button:hover:not(:disabled) { color: #f16a2a; }
        .mm-eye-button:disabled { cursor: not-allowed; opacity: 0.6; }
        .mm-eye-button svg { width: 19px; height: 19px; }
        .mm-remember { display: flex; align-items: center; gap: 9px; width: fit-content; margin: 19px 0 24px; color: #777783; cursor: pointer; font-size: 11px; }
        .mm-remember input { position: absolute; opacity: 0; pointer-events: none; }
        .mm-checkmark { width: 16px; height: 16px; display: inline-block; border: 1px solid #d8d8e0; border-radius: 5px; background: #fff; transition: all 0.2s; }
        .mm-remember input:checked + .mm-checkmark { border-color: #f15d1d; background: #f15d1d; box-shadow: inset 0 0 0 3px #fff; }
        .mm-submit {
          width: 100%; height: 53px; display: flex; align-items: center; justify-content: center; gap: 12px;
          border: 0; border-radius: 12px; color: white; cursor: pointer;
          background: linear-gradient(105deg, #ff762e, #ed4e0b);
          box-shadow: 0 10px 22px rgba(239,85,20,.22);
          font: 700 13px 'DM Sans', sans-serif; transition: transform .18s, box-shadow .18s, opacity .18s;
        }
        .mm-submit:hover:not(:disabled) { transform: translateY(-2px); box-shadow: 0 14px 26px rgba(239,85,20,.3); }
        .mm-submit:active:not(:disabled) { transform: translateY(0); }
        .mm-submit:disabled { cursor: wait; opacity: .75; }
        .mm-submit span:last-child { font-size: 19px; line-height: 1; }
        .mm-spinner { width: 15px; height: 15px; border: 2px solid rgba(255,255,255,.4); border-top-color: white; border-radius: 50%; animation: mm-spin .7s linear infinite; }
        @keyframes mm-spin { to { transform: rotate(360deg); } }
        .mm-error { margin: -9px 0 16px; padding: 10px 12px; border: 1px solid #ffd7d0; border-radius: 9px; color: #b52d1a; background: #fff5f2; font-size: 11px; line-height: 1.5; }
        .mm-secure-note { display: flex; align-items: center; justify-content: center; gap: 7px; margin-top: 23px; color: #9999a3; font-size: 10px; }
        .mm-secure-note svg { width: 15px; height: 15px; color: #45a57b; }
        .mm-bottom { display: flex; flex-direction: column; align-items: center; gap: 9px; margin-top: 44px; color: #9999a3; text-align: center; font-size: 10px; line-height: 1.5; }
        .mm-copyright { color: #b7b7c0; font-size: 9px; }
        @media (max-width: 800px) {
          .mm-login { padding: 24px 16px; }
          .mm-shell { max-width: 520px; min-height: auto; display: block; border-radius: 23px; }
          .mm-brand-panel { display: none; }
          .mm-form-panel { padding: 34px clamp(24px, 7vw, 42px) 28px; }
          .mm-mobile-brand { display: flex; align-items: center; justify-content: center; gap: 11px; margin-bottom: 38px; font: 800 17px Manrope, -apple-system, sans-serif; }
          .mm-logo-small { width: 40px; height: 40px; border-radius: 12px; }
          .mm-logo-small svg { width: 26px; height: 26px; }
          .mm-form-heading { margin-bottom: 28px; }
          .mm-bottom { margin-top: 34px; }
        }
        @media (max-width: 390px) {
          .mm-login { padding: 14px 10px; }
          .mm-form-panel { padding: 28px 20px 24px; }
          .mm-form-heading h2 { font-size: 24px; }
          .mm-password-label { align-items: flex-start; }
        }
        @media (prefers-reduced-motion: reduce) {
          .mm-login *, .mm-login *:before, .mm-login *:after { animation-duration: .01ms !important; transition-duration: .01ms !important; }
        }
      `}</style>

      <div className="mm-orb mm-orb-one"></div>
      <div className="mm-orb mm-orb-two"></div>

      <div className="mm-shell">
        {/* Brand Panel */}
        <div className="mm-brand-panel">
          <div>
            <div className="mm-brand-top">
              <div className="mm-logo">
                <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 15l-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8l-9 9z" fill="currentColor"/>
                </svg>
              </div>
              <div className="mm-brand-name">Maha<b>Maintain</b></div>
            </div>

            <div className="mm-brand-copy">
              <span className="mm-eyebrow"><i></i> PROFESSIONAL ADMIN PANEL</span>
              <h1>Manage Your <em>Services</em> & <em>Offers</em></h1>
              <p>Complete control over service pricing, promotional banners, and discount coupons. Professional tools for administrators.</p>

              <div style={{ marginTop: '32px', display: 'flex', flexDirection: 'column', gap: '16px' }}>
                <div className="mm-feature-card">
                  <div className="mm-feature-icon">
                    <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                      <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 15l-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8l-9 9z" fill="currentColor"/>
                    </svg>
                  </div>
                  <div>
                    <strong>Real-time Updates</strong>
                    <span>Instant service & price changes</span>
                  </div>
                </div>

                <div className="mm-feature-card">
                  <div className="mm-feature-icon">
                    <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                      <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 15l-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8l-9 9z" fill="currentColor"/>
                    </svg>
                  </div>
                  <div>
                    <strong>Secure Access</strong>
                    <span>Protected with encrypted tokens</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="mm-brand-footer">
            <span>© 2024 MahaMaintain Pro</span>
            <span>Admin Portal v1.0</span>
          </div>
        </div>

        {/* Form Panel */}
        <div className="mm-form-panel">
          <div>
            {/* Mobile branding */}
            <div className="mm-mobile-brand">
              <div className="mm-logo-small" style={{ background: 'linear-gradient(145deg, #ff7a32, #f04b08)' }}>
                <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 15l-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8l-9 9z" fill="white"/>
                </svg>
              </div>
              <span>Maha<b>Maintain</b></span>
            </div>

            <div className="mm-form-heading">
              <span className="mm-welcome">SIGN IN</span>
              <h2>Welcome back</h2>
              <p>Manage your services, banners and offers from the admin panel</p>
            </div>

            {/* Error message */}
            {error && <div className="mm-error">{error}</div>}

            <form onSubmit={submit}>
              {/* Username field */}
              <label className="mm-label">Username</label>
              <div className="mm-input-wrap">
                <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <path d="M12 12c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm0 2c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z" fill="currentColor"/>
                </svg>
                <input
                  type="text"
                  placeholder="Enter your username"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  autoComplete="username"
                  required
                  disabled={busy}
                />
              </div>

              {/* Password field */}
              <label className="mm-label" style={{ marginTop: '20px' }}>Password</label>
              <div className="mm-input-wrap">
                <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <path d="M18 8h-1V6c0-2.76-2.24-5-5-5s-5 2.24-5 5v2H6c-1.1 0-2 .9-2 2v10c0 1.1.9 2 2 2h12c1.1 0 2-.9 2-2V10c0-1.1-.9-2-2-2zM9 6c0-1.66 1.34-3 3-3s3 1.34 3 3v2H9V6zm9 14H6V10h12v10zm-6-3c1.1 0 2-1.34 2-3s-1.34-2-2-2-2 1.34-2 3 1.34 2 2 2z" fill="currentColor"/>
                </svg>
                <input
                  type={showPassword ? 'text' : 'password'}
                  placeholder="Enter your password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  autoComplete="current-password"
                  required
                  disabled={busy}
                />
                <button
                  type="button"
                  className="mm-eye-button"
                  onClick={() => setShowPassword(!showPassword)}
                  title={showPassword ? 'Hide password' : 'Show password'}
                  disabled={busy}
                >
                  {showPassword ? (
                    <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                      <path d="M12 5C7 5 2.73 8.11 1 12.46C2.73 16.89 7 20 12 20c5 0 9.27-3.11 11-7.54C21.27 8.11 17 5 12 5zm0 9c-1.66 0-3-1.34-3-3s1.34-3 3-3 3 1.34 3 3-1.34 3-3 3z" fill="currentColor"/>
                    </svg>
                  ) : (
                    <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                      <path d="M11.83 9L15.64 12.81C15.87 12.35 16 11.84 16 11.31C16 9.5 14.5 8 12.69 8C12.16 8 11.65 8.13 11.18 8.36M2 4.27L4.28 6.46L4.73 7.73C3.08 9.3 1.78 11.25 1 13.5C2.73 17.89 7 21 12 21C13.05 21 14.08 20.88 15.09 20.65L16.27 21.92L19.73 25.38L21 24.1L3.27 2.98M12 7C15.31 7 18 9.69 18 13C18 13.67 17.87 14.3 17.64 14.87L21 18.24C22.5 16.56 23.67 14.5 24 12C22.27 8.11 18 5 12 5C10.35 5 8.76 5.27 7.24 5.75L10.17 8.68C10.7 7.87 11.55 7 12 7Z" fill="currentColor"/>
                    </svg>
                  )}
                </button>
              </div>

              {/* Remember & Forgot */}
              <div className="mm-password-label">
                <label className="mm-remember">
                  <input
                    type="checkbox"
                    checked={rememberMe}
                    onChange={(e) => setRememberMe(e.target.checked)}
                    disabled={busy}
                  />
                  <span className="mm-checkmark"></span>
                  <span>Remember me</span>
                </label>
              </div>

              {/* Submit button */}
              <button type="submit" className="mm-submit" disabled={busy || !username || !password}>
                {busy ? (
                  <>
                    <span className="mm-spinner"></span>
                    <span>Signing in...</span>
                  </>
                ) : (
                  <span>Sign in to Admin Panel</span>
                )}
              </button>
            </form>

            {/* Secure note */}
            <div className="mm-secure-note">
              <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M12 1L3 5v6c0 5.55 3.84 10.74 9 12 5.16-1.26 9-6.45 9-12V5l-9-4z" fill="currentColor"/>
              </svg>
              <span>Secure, encrypted connection</span>
            </div>
          </div>

          {/* Footer */}
          <div className="mm-bottom">
            <span>Contact your administrator if you need help accessing your account</span>
            <div className="mm-copyright">MahaMaintain Pro Admin Panel © 2024</div>
          </div>
        </div>
      </div>
    </div>
  );
}
