import { useState } from 'react'
import { supabase } from '../supabaseClient'

export default function Splash() {
  const [email, setEmail] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [sent, setSent] = useState(false)

  async function handleSubmit(e) {
    e.preventDefault()
    if (!email.trim()) return
    setLoading(true)
    setError('')

    // Check if user exists and is approved
    const { data: profile } = await supabase
      .from('profiles')
      .select('approved')
      .eq('email', email.trim().toLowerCase())
      .maybeSingle()

    if (!profile) {
      setLoading(false)
      // Not registered — but we don't navigate, we show inline message
      setError('no_user')
      return
    }

    if (!profile.approved) {
      setLoading(false)
      setError('not_approved')
      return
    }

    const { error: authError } = await supabase.auth.signInWithOtp({
      email: email.trim().toLowerCase(),
      options: {
        emailRedirectTo: `${window.location.origin}/home`,
      }
    })

    setLoading(false)

    if (authError) {
      setError('Something went wrong. Please try again.')
      return
    }

    setSent(true)
  }

  if (sent) {
    return (
      <div style={styles.page}>
        <div style={styles.logoBlock}>
          <img src="/ctct-logo.svg" alt="CTCT" style={styles.logo} />
          <p style={styles.tagline}>connect · share · create</p>
        </div>
        <div style={styles.successBlock}>
          <p style={styles.successText}>Magic link sent to <strong>{email}</strong>.</p>
          <p style={styles.successText}>Check your inbox and click the link to sign in.</p>
        </div>
        <button onClick={() => setSent(false)} style={styles.backButton}>
          Use a different email
        </button>
      </div>
    )
  }

  return (
    <div style={styles.page}>
      <div style={styles.logoBlock}>
        <img src="/ctct-logo.svg" alt="CTCT" style={styles.logo} />
        <p style={styles.tagline}>connect · share · create</p>
      </div>

      <form onSubmit={handleSubmit} style={styles.form}>
        <input
          type="email"
          placeholder="Your email address"
          value={email}
          onChange={e => setEmail(e.target.value)}
          style={styles.input}
          autoComplete="email"
          required
        />

        {error === 'no_user' && (
          <div style={styles.errorBlock}>
            <p style={styles.errorText}>Email not found.</p>
            <a href="/register" style={styles.link}>Register to use this app</a>
          </div>
        )}
        {error === 'not_approved' && (
          <div style={styles.errorBlock}>
            <p style={styles.errorText}>Your account is pending approval.</p>
            <p style={styles.errorText}>You'll receive an email once activated.</p>
          </div>
        )}
        {error && error !== 'no_user' && error !== 'not_approved' && (
          <p style={styles.errorText}>{error}</p>
        )}

        <button type="submit" style={styles.button} disabled={loading}>
          {loading ? 'Checking…' : 'START'}
        </button>
      </form>
    </div>
  )
}

const styles = {
  page: {
    minHeight: '100vh',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    padding: '2rem',
    gap: '3rem',
  },
  logoBlock: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    gap: '1rem',
  },
  logo: { width: '200px' },
  tagline: {
    color: 'var(--gold)',
    letterSpacing: '0.15em',
    fontSize: '0.9rem',
  },
  form: {
    width: '100%',
    display: 'flex',
    flexDirection: 'column',
    gap: '1rem',
  },
  input: {
    width: '100%',
    padding: '0.85rem 1rem',
    border: '2px solid var(--plum)',
    borderRadius: '6px',
    fontSize: '1rem',
    background: 'var(--white)',
    color: 'var(--text)',
    outline: 'none',
  },
  button: {
    width: '100%',
    padding: '0.85rem',
    background: 'var(--plum)',
    color: 'var(--white)',
    border: 'none',
    borderRadius: '6px',
    fontSize: '1rem',
    fontWeight: '700',
    letterSpacing: '0.1em',
    cursor: 'pointer',
  },
  backButton: {
    background: 'none',
    border: 'none',
    color: 'var(--plum)',
    cursor: 'pointer',
    fontSize: '0.9rem',
    textDecoration: 'underline',
    padding: '0.5rem',
  },
  errorBlock: {
    background: '#fdf0ee',
    border: '1px solid #e8b4ae',
    borderRadius: '6px',
    padding: '0.75rem 1rem',
    display: 'flex',
    flexDirection: 'column',
    gap: '0.4rem',
  },
  errorText: {
    color: '#c0392b',
    fontSize: '0.875rem',
  },
  successBlock: {
    background: 'var(--white)',
    border: '2px solid var(--gold)',
    borderRadius: '6px',
    padding: '1.5rem',
    display: 'flex',
    flexDirection: 'column',
    gap: '0.75rem',
    width: '100%',
  },
  successText: {
    color: 'var(--plum)',
    lineHeight: '1.5',
  },
  link: {
    color: 'var(--plum)',
    fontSize: '0.875rem',
  },
}