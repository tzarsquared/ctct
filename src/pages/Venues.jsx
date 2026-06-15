import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { supabase } from '../supabaseClient'
import Header from '../components/Header'
import useProfile from '../hooks/useProfile'

export default function Venues() {
  const profile = useProfile()
  const navigate = useNavigate()
  const [venues, setVenues] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function fetchVenues() {
      const { data, error } = await supabase
        .from('venues')
        .select('id, name, logo_url, address, description')
        .order('name')

      if (!error) setVenues(data || [])
      setLoading(false)
    }
    fetchVenues()
  }, [])

  return (
    <div style={styles.page}>
      <Header title="VENUES" profile={profile} />

      {profile?.permissions >= 1 && (
        <button onClick={() => navigate('/venues/add')} style={styles.addButton}>
          + Add Venue
        </button>
      )}

      {loading && <p style={styles.empty}>Loading…</p>}

      {!loading && venues.length === 0 && (
        <p style={styles.empty}>No venues yet.</p>
      )}

      {venues.map(v => (
        <div key={v.id} style={styles.card} onClick={() => navigate(`/venues/${v.id}`)}>
          {v.logo_url
            ? <img src={v.logo_url} alt={v.name} style={styles.logo} />
            : <div style={styles.logoDefault}>{v.name.charAt(0)}</div>
          }
          <div style={styles.cardBody}>
            <p style={styles.cardTitle}>{v.name}</p>
            {v.address && <p style={styles.cardSub}>📍 {v.address}</p>}
            {v.description && (
              <p style={styles.cardDesc}>
                {v.description.length > 80 ? v.description.slice(0, 80) + '…' : v.description}
              </p>
            )}
          </div>
        </div>
      ))}
    </div>
  )
}

const styles = {
  page: { minHeight: '100vh', display: 'flex', flexDirection: 'column', padding: '2rem', gap: '1rem' },
  addButton: { alignSelf: 'flex-end', background: 'var(--gold)', color: 'var(--white)', border: 'none', borderRadius: '6px', padding: '0.5rem 1rem', fontWeight: '700', cursor: 'pointer', fontSize: '0.9rem' },
  card: { background: 'var(--white)', border: '2px solid var(--grey-light)', borderRadius: '10px', padding: '1rem', display: 'flex', gap: '1rem', alignItems: 'center', cursor: 'pointer' },
  logo: { width: '56px', height: '56px', borderRadius: '8px', objectFit: 'cover', flexShrink: 0 },
  logoDefault: { width: '56px', height: '56px', borderRadius: '8px', background: 'var(--plum)', color: 'var(--white)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.5rem', fontWeight: '700', flexShrink: 0 },
  cardBody: { display: 'flex', flexDirection: 'column', gap: '0.2rem' },
  cardTitle: { color: 'var(--plum)', fontWeight: '700', fontSize: '1rem' },
  cardSub: { color: 'var(--grey-mid)', fontSize: '0.85rem' },
  cardDesc: { color: 'var(--grey-mid)', fontSize: '0.85rem', lineHeight: '1.4' },
  empty: { color: 'var(--grey-mid)', textAlign: 'center', marginTop: '2rem' },
}