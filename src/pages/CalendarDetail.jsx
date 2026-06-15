import { useState, useEffect } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { supabase } from '../supabaseClient'
import Header from '../components/Header'
import useProfile from '../hooks/useProfile'

function formatDate(dateStr) {
  const d = new Date(dateStr + 'T00:00:00')
  return d.toLocaleDateString('en-ZA', { weekday: 'long', day: 'numeric', month: 'long' })
}

function formatTime(timeStr) {
  if (!timeStr) return null
  const [h, m] = timeStr.split(':')
  const d = new Date()
  d.setHours(h, m)
  return d.toLocaleTimeString('en-ZA', { hour: '2-digit', minute: '2-digit' })
}

export default function CalendarDetail() {
  const { id } = useParams()
  const profile = useProfile()
  const navigate = useNavigate()
  const [event, setEvent] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function fetchEvent() {
      const { data, error } = await supabase
        .from('events')
        .select(`
          id, name, description, image_url, rsvp, created_by,
          venue:venues(name, address),
          event_dates(event_date, event_time),
          event_societies(society:societies(name))
        `)
        .eq('id', id)
        .single()

      if (!error) setEvent(data)
      setLoading(false)
    }
    fetchEvent()
  }, [id])

  async function handleDelete() {
    if (!confirm('Delete this event?')) return
    await supabase.from('events').delete().eq('id', id)
    navigate('/calendar')
  }

  if (loading) return <div style={styles.page}><p>Loading…</p></div>
  if (!event) return <div style={styles.page}><p>Event not found.</p></div>

  const sortedDates = [...event.event_dates].sort((a, b) =>
    a.event_date > b.event_date ? 1 : -1
  )

  return (
    <div style={styles.page}>
      <Header title="" profile={profile} />

      {event.image_url && (
        <img src={event.image_url} alt={event.name} style={styles.heroImage} />
      )}

      <div style={styles.body}>
        <h2 style={styles.eventTitle}>{event.name}</h2>

        {event.event_societies?.length > 0 && (
          <p style={styles.meta}>
            {event.event_societies.map(es => es.society?.name).filter(Boolean).join(', ')}
          </p>
        )}

        {event.venue && (
          <p style={styles.meta}>📍 {event.venue.name}{event.venue.address ? `, ${event.venue.address}` : ''}</p>
        )}

        <div style={styles.dateList}>
          {sortedDates.map((d, i) => (
            <div key={i} style={styles.dateRow}>
              <span style={styles.dateText}>{formatDate(d.event_date)}</span>
              {d.event_time && (
                <span style={styles.timeText}>{formatTime(d.event_time)}</span>
              )}
            </div>
          ))}
        </div>

        {event.description && (
          <p style={styles.description}>{event.description}</p>
        )}

        {event.rsvp && (
          <a 
            href={event.rsvp.startsWith('http') ? event.rsvp : `mailto:${event.rsvp}`}
            style={styles.rsvpButton}
          >
            BOOK NOW
          </a>
        )}

        <div style={styles.ownerActions}>
          <button
            onClick={() => navigate(`/calendar/${id}/edit`)}
            style={styles.editButton}
          >
            Edit
          </button>
          <button onClick={handleDelete} style={styles.deleteButton}>
            Delete
          </button>
        </div>
      </div>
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
  heroImage: {
    width: '100%',
    borderRadius: '10px',
    objectFit: 'cover',
    maxHeight: '220px',
  },
  body: {
    display: 'flex',
    flexDirection: 'column',
    gap: '0.75rem',
  },
  eventTitle: {
    color: 'var(--plum)',
    fontSize: '1.5rem',
    fontWeight: '900',
  },
  meta: {
    color: 'var(--grey-mid)',
    fontSize: '0.9rem',
  },
  dateList: {
    display: 'flex',
    flexDirection: 'column',
    gap: '0.4rem',
    padding: '0.75rem 0',
    borderTop: '1px solid var(--grey-light)',
    borderBottom: '1px solid var(--grey-light)',
  },
  dateRow: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  dateText: {
    color: 'var(--plum)',
    fontWeight: '700',
    fontSize: '0.95rem',
  },
  timeText: {
    color: 'var(--gold)',
    fontWeight: '700',
    fontSize: '0.95rem',
  },
  description: {
    color: 'var(--text)',
    lineHeight: '1.6',
    fontSize: '0.95rem',
  },
  rsvpButton: {
    display: 'block',
    textAlign: 'center',
    background: 'var(--gold)',
    color: 'var(--white)',
    padding: '0.85rem',
    borderRadius: '6px',
    fontWeight: '700',
    letterSpacing: '0.1em',
    textDecoration: 'none',
    marginTop: '0.5rem',
  },
  ownerActions: {
    display: 'flex',
    gap: '1rem',
    marginTop: '1rem',
  },
  editButton: {
    flex: 1,
    padding: '0.75rem',
    background: 'var(--white)',
    color: 'var(--plum)',
    border: '2px solid var(--plum)',
    borderRadius: '6px',
    fontWeight: '700',
    cursor: 'pointer',
  },
  deleteButton: {
    flex: 1,
    padding: '0.75rem',
    background: 'var(--white)',
    color: '#c0392b',
    border: '2px solid #c0392b',
    borderRadius: '6px',
    fontWeight: '700',
    cursor: 'pointer',
  },
}