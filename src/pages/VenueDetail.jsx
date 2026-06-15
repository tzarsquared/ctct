import { useState, useEffect } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { supabase } from '../supabaseClient'
import Header from '../components/Header'
import useProfile from '../hooks/useProfile'
import SocialIcon from '../components/SocialIcon'

export default function VenueDetail() {
  const { id } = useParams()
  const profile = useProfile()
  const navigate = useNavigate()
  const [venue, setVenue] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function fetchVenue() {
      const { data, error } = await supabase
        .from('venues')
        .select(`
          id, name, logo_url, website, address, description, image_url,
          venue_contacts(name, email),
          venue_socials(site, handle)
        `)
        .eq('id', id)
        .single()

      if (!error) setVenue(data)
      setLoading(false)
    }
    fetchVenue()
  }, [id])

  if (loading) return <div style={styles.page}><p>Loading…</p></div>
  if (!venue) return <div style={styles.page}><p>Venue not found.</p></div>

  const canEdit = profile?.permissions >= 1

  return (
    <div style={styles.page}>
      <Header title="" profile={profile} />

      <div style={styles.heroRow}>
        {venue.logo_url
          ? <img src={venue.logo_url} alt={venue.name} style={styles.logo} />
          : <div style={styles.logoDefault}>{venue.name.charAt(0)}</div>
        }
        <h2 style={styles.name}>{venue.name}</h2>
      </div>

      {venue.image_url && (
        <img src={venue.image_url} alt={venue.name} style={styles.heroImage} />
      )}

      {venue.description && (
        <p style={styles.description}>{venue.description}</p>
      )}

      {(venue.website || venue.address) && (
        <div style={styles.section}>
          {venue.website && (
            <a href={venue.website} style={styles.link} target="_blank" rel="noreferrer">
              🌐 {venue.website}
            </a>
          )}
          {venue.address && (
            <a 
              href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(venue.name)}`}
              target="_blank"
              rel="noreferrer"
              style={styles.meta}
            >
              📍 {venue.address}
            </a>
          )}
        </div>
      )}

      {venue.venue_contacts?.length > 0 && (
        <div style={styles.section}>
          <h3 style={styles.sectionTitle}>Contacts</h3>
          {venue.venue_contacts.map((c, i) => (
            <div key={i} style={styles.contactRow}>
              <p style={styles.contactName}>{c.name}</p>
              <a href={`mailto:${c.email}`} style={styles.link}>{c.email}</a>
            </div>
          ))}
        </div>
      )}

      {venue.venue_socials?.length > 0 && (
        <div style={styles.section}>
          <h3 style={styles.sectionTitle}>Social Media</h3>
          <div style={styles.iconRow}>
            {venue.venue_socials.map((s, i) => (
              <SocialIcon key={i} site={s.site} handle={s.handle} />
            ))}
          </div>
        </div>
      )}

      {canEdit && (
        <button
          onClick={() => navigate(`/venues/${id}/edit`)}
          style={styles.editButton}
        >
          Edit Venue
        </button>
      )}
    </div>
  )
}

const styles = {
  page: { minHeight: '100vh', display: 'flex', flexDirection: 'column', padding: '2rem', gap: '1.5rem' },
  heroRow: { display: 'flex', alignItems: 'center', gap: '1rem' },
  logo: { width: '72px', height: '72px', borderRadius: '10px', objectFit: 'cover', flexShrink: 0 },
  logoDefault: { width: '72px', height: '72px', borderRadius: '10px', background: 'var(--plum)', color: 'var(--white)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '2rem', fontWeight: '700', flexShrink: 0 },
  name: { color: 'var(--plum)', fontSize: '1.4rem', fontWeight: '900' },
  description: { color: 'var(--text)', lineHeight: '1.6', fontSize: '0.95rem' },
  section: { display: 'flex', flexDirection: 'column', gap: '0.4rem', paddingTop: '1rem', borderTop: '1px solid var(--grey-light)' },
  sectionTitle: { color: 'var(--plum)', fontSize: '0.85rem', fontWeight: '700', letterSpacing: '0.08em', textTransform: 'uppercase', marginBottom: '0.25rem' },
  meta: { color: 'var(--text)', fontSize: '0.9rem' },
  link: { color: 'var(--plum)', fontSize: '0.9rem' },
  contactRow: { display: 'flex', flexDirection: 'column', gap: '0.15rem', paddingBottom: '0.75rem' },
  contactName: { color: 'var(--plum)', fontWeight: '700', fontSize: '0.95rem' },
  editButton: { width: '100%', padding: '0.85rem', background: 'var(--white)', color: 'var(--plum)', border: '2px solid var(--plum)', borderRadius: '6px', fontSize: '1rem', fontWeight: '700', cursor: 'pointer', marginTop: '0.5rem' },
  heroImage: { width: '100%', borderRadius: '10px', objectFit: 'cover', maxHeight: '220px' },
  iconRow: { display: 'flex', gap: '1rem' }
}