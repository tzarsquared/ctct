import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { supabase } from '../supabaseClient'
import Header from '../components/Header'
import useProfile from '../hooks/useProfile'

export default function Societies() {
  const profile = useProfile()
  const navigate = useNavigate()
  const [societies, setSocieties] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function fetchSocieties() {
      const { data, error } = await supabase
        .from('societies')
        .select('id, name, nickname, logo_url, description')
        .order('name')

      if (!error) setSocieties(data || [])
      setLoading(false)
    }
    fetchSocieties()
  }, [])

  return (
    <div style={styles.page}>
      <Header title="SOCIETIES" profile={profile} />

      {profile?.permissions >= 1 && (
        <button onClick={() => navigate('/societies/add')} style={styles.addButton}>
          + Add Society
        </button>
      )}

      {loading && <p style={styles.empty}>Loading…</p>}

      {!loading && societies.length === 0 && (
        <p style={styles.empty}>No societies yet.</p>
      )}

      {societies.map(s => (
        <div key={s.id} style={styles.card} onClick={() => navigate(`/societies/${s.id}`)}>
          {s.logo_url
            ? <img src={s.logo_url} alt={s.name} style={styles.logo} />
            : <div style={styles.logoDefault}>{s.name.charAt(0)}</div>
          }
          <div style={styles.cardBody}>
            <p style={styles.cardTitle}>{s.name}</p>
            {s.nickname && <p style={styles.cardSub}>{s.nickname}</p>}
            {s.description && (
              <p style={styles.cardDesc}>
                {s.description.length > 80 ? s.description.slice(0, 80) + '…' : s.description}
              </p>
            )}
          </div>
        </div>
      ))}
    </div>
  )
}

const styles = {
  page: {
    minHeight: '100vh',
    display: 'flex',
    flexDirection: 'column',
    padding: '2rem',
    gap: '1rem',
  },
  addButton: {
    alignSelf: 'flex-end',
    background: 'var(--gold)',
    color: 'var(--white)',
    border: 'none',
    borderRadius: '6px',
    padding: '0.5rem 1rem',
    fontWeight: '700',
    cursor: 'pointer',
    fontSize: '0.9rem',
  },
  card: {
    background: 'var(--white)',
    border: '2px solid var(--grey-light)',
    borderRadius: '10px',
    padding: '1rem',
    display: 'flex',
    gap: '1rem',
    alignItems: 'center',
    cursor: 'pointer',
  },
  logo: {
    width: '56px',
    height: '56px',
    borderRadius: '8px',
    objectFit: 'cover',
    flexShrink: 0,
  },
  logoDefault: {
    width: '56px',
    height: '56px',
    borderRadius: '8px',
    background: 'var(--plum)',
    color: 'var(--white)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontSize: '1.5rem',
    fontWeight: '700',
    flexShrink: 0,
  },
  cardBody: {
    display: 'flex',
    flexDirection: 'column',
    gap: '0.2rem',
  },
  cardTitle: {
    color: 'var(--plum)',
    fontWeight: '700',
    fontSize: '1rem',
  },
  cardSub: {
    color: 'var(--gold)',
    fontSize: '0.85rem',
    fontWeight: '600',
  },
  cardDesc: {
    color: 'var(--grey-mid)',
    fontSize: '0.85rem',
    lineHeight: '1.4',
  },
  empty: {
    color: 'var(--grey-mid)',
    textAlign: 'center',
    marginTop: '2rem',
  },
}