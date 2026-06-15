import { useState, useEffect } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { supabase } from '../supabaseClient'
import Header from '../components/Header'
import useProfile from '../hooks/useProfile'
import SocialIcon from '../components/SocialIcon'

export default function SocietyDetail() {
  const { id } = useParams()
  const profile = useProfile()
  const navigate = useNavigate()
  const [society, setSociety] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function fetchSociety() {
      const { data, error } = await supabase
        .from('societies')
        .select(`
          id, name, nickname, logo_url, description,
          website, subs, clubhouse, maps_url,
          society_contacts(label, name, email, phone),
          society_socials(site, handle)
        `)
        .eq('id', id)
        .single()

      if (!error) setSociety(data)
      setLoading(false)
    }
    fetchSociety()
  }, [id])

  if (loading) return <div style={styles.page}><p>Loading…</p></div>
  if (!society) return <div style={styles.page}><p>Society not found.</p></div>

  const canEdit = profile?.permissions >= 1

  return (
    <div style={styles.page}>
      <Header title="" profile={profile} />

      <div style={styles.heroRow}>
        {society.logo_url
          ? <img src={society.logo_url} alt={society.name} style={styles.logo} />
          : <div style={styles.logoDefault}>{society.name.charAt(0)}</div>
        }
        <div>
          <h2 style={styles.name}>{society.name}</h2>
          {society.nickname && <p style={styles.nickname}>{society.nickname}</p>}
        </div>
      </div>

      {society.description && (
        <p style={styles.description}>{society.description}</p>
      )}

      {(society.website || society.subs) && (
        <div style={styles.section}>
          {society.website && (
            <a href={society.website} style={styles.link} target="_blank" rel="noreferrer">
              🌐 {society.website}
            </a>
          )}
          {society.subs && <p style={styles.meta}>💰 {society.subs}</p>}
        </div>
      )}

      {(society.clubhouse) && (
        <div style={styles.section}>
          {society.clubhouse && <p style={styles.meta}>🏠 {society.clubhouse}</p>}
          {society.maps_url && (
          <a href={society.maps_url} target="_blank" rel="noreferrer" style={styles.link}>
            📍 View on Google Maps
          </a>
        )}
        </div>
      )}

      {society.society_contacts?.length > 0 && (
        <div style={styles.section}>
          <h3 style={styles.sectionTitle}>Contacts</h3>
          {society.society_contacts.map((c, i) => (
            <div key={i} style={styles.contactRow}>
              <p style={styles.contactLabel}>{c.label}</p>
              <p style={styles.contactName}>{c.name}</p>
              <a href={`mailto:${c.email}`} style={styles.link}>{c.email}</a>
              {c.phone && <a href={`tel:${c.phone}`} style={styles.link}>{c.phone}</a>}
            </div>
          ))}
        </div>
      )}

      {society.society_socials?.length > 0 && (
        <div style={styles.section}>
          <h3 style={styles.sectionTitle}>Social Media</h3>
          <div style={styles.iconRow}>
            {society.society_socials.map((s, i) => (
              <SocialIcon key={i} site={s.site} handle={s.handle} />
            ))}
          </div>
        </div>
      )}

      {canEdit && (
        <button
          onClick={() => navigate(`/societies/${id}/edit`)}
          style={styles.editButton}
        >
          Edit Society
        </button>
      )}
    </div>
  )
}

const styles = {
  page: {
    minHeight: '100vh',
    display: 'flex',
    flexDirection: 'column',
    padding: '2rem',
    gap: '1.5rem',
  },
  heroRow: {
    display: 'flex',
    alignItems: 'center',
    gap: '1rem',
  },
  logo: {
    width: '72px',
    height: '72px',
    borderRadius: '10px',
    objectFit: 'cover',
    flexShrink: 0,
  },
  logoDefault: {
    width: '72px',
    height: '72px',
    borderRadius: '10px',
    background: 'var(--plum)',
    color: 'var(--white)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontSize: '2rem',
    fontWeight: '700',
    flexShrink: 0,
  },
  name: {
    color: 'var(--plum)',
    fontSize: '1.4rem',
    fontWeight: '900',
  },
  nickname: {
    color: 'var(--gold)',
    fontSize: '0.9rem',
    fontWeight: '600',
  },
  description: {
    color: 'var(--text)',
    lineHeight: '1.6',
    fontSize: '0.95rem',
  },
  section: {
    display: 'flex',
    flexDirection: 'column',
    gap: '0.4rem',
    paddingTop: '1rem',
    borderTop: '1px solid var(--grey-light)',
  },
  sectionTitle: {
    color: 'var(--plum)',
    fontSize: '0.85rem',
    fontWeight: '700',
    letterSpacing: '0.08em',
    textTransform: 'uppercase',
    marginBottom: '0.25rem',
  },
  meta: {
    color: 'var(--text)',
    fontSize: '0.9rem',
  },
  link: {
    color: 'var(--plum)',
    fontSize: '0.9rem',
  },
  contactRow: {
    display: 'flex',
    flexDirection: 'column',
    gap: '0.15rem',
    paddingBottom: '0.75rem',
  },
  contactLabel: {
    color: 'var(--grey-mid)',
    fontSize: '0.8rem',
    textTransform: 'uppercase',
    letterSpacing: '0.05em',
  },
  contactName: {
    color: 'var(--plum)',
    fontWeight: '700',
    fontSize: '0.95rem',
  },
  editButton: {
    width: '100%',
    padding: '0.85rem',
    background: 'var(--white)',
    color: 'var(--plum)',
    border: '2px solid var(--plum)',
    borderRadius: '6px',
    fontSize: '1rem',
    fontWeight: '700',
    cursor: 'pointer',
    marginTop: '0.5rem',
  },
  iconRow: {
    display: 'flex',
    gap: '1rem',
  }
}