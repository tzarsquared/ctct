import { useState } from 'react'
import { useNavigate, useLocation } from 'react-router-dom'
import { supabase } from '../supabaseClient'

export default function Register() {
  const { state } = useLocation()
  const [email, setEmail] = useState(state?.email || '')
  const [name, setName] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [done, setDone] = useState(false)
  const navigate = useNavigate()

  async function handleRegister(e) {
    e.preventDefault()
    setLoading(true)
    setError('')

    const { error: authError } = await supabase.auth.signUp({
      email: email.trim().toLowerCase(),
      password: crypto.randomUUID(),
      options: {
        data: { name: name.trim() }
      }
    })

    setLoading(false)

    if (authError) {
      setError(authError.message)
      return
    }

    setDone(true)
  }

  if (done) {
    return (
      <div style={styles.page}>
        <div style={styles.header}>
          <img src="/ctct-logo.svg" alt="CTCT" style={styles.logo} />
          <h1 style={styles.title}>REGISTER</h1>
        </div>
        <div style={styles.successBlock}>
          <p style={styles.successText}>Thanks, {name}.</p>
          <p style={styles.successText}>Your registration has been sent for approval. You'll receive an email once your account is activated.</p>
        </div>
        <button onClick={() => navigate('/')} style={styles.button}>
          Back to start
        </button>
      </div>
    )
  }

  return (
    <div style={styles.page}>
      <div style={styles.header}>
        <img src="/ctct-logo.svg" alt="CTCT" style={styles.logo} />
        <h1 style={styles.title}>REGISTER</h1>
      </div>

      <form onSubmit={handleRegister} style={styles.form}>
        <input
          type="email"
          placeholder="Your email address"
          value={email}
          onChange={e => setEmail(e.target.value)}
          style={styles.input}
          required
        />
        <input
          type="text"
          placeholder="Your name"
          value={name}
          onChange={e => setName(e.target.value)}
          style={styles.input}
          autoFocus
          required
        />

        {error && <p style={styles.error}>{error}</p>}

        <button type="submit" style={styles.button} disabled={loading}>
          {loading ? 'Registering…' : 'REGISTER'}
        </button>
        <button type="button" onClick={() => navigate('/')} style={styles.backButton}>
          Back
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
    padding: '2rem',
    gap: '2rem',
  },
  header: {
    display: 'flex',
    alignItems: 'center',
    gap: '1rem',
  },
  logo: { width: '70px' },
  title: {
    color: 'var(--plum)',
    fontSize: '2rem',
    fontWeight: '900',
    letterSpacing: '0.05em',
  },
  form: {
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
    marginTop: '0.5rem',
  },
  backButton: {
    background: 'none',
    border: 'none',
    color: 'var(--plum)',
    cursor: 'pointer',
    fontSize: '0.9rem',
    textAlign: 'center',
    padding: '0.5rem',
  },
  error: {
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
  },
  successText: {
    color: 'var(--plum)',
    lineHeight: '1.5',
  },
}
