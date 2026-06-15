import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { supabase } from '../supabaseClient'
import Header from '../components/Header'
import useProfile from '../hooks/useProfile'

function formatDate(dateStr) {
  const d = new Date(dateStr + 'T00:00:00')
  return d.toLocaleDateString('en-ZA', { weekday: 'long', day: 'numeric', month: 'long' })
}

function groupEvents(events) {
  const today = new Date()
  today.setHours(0, 0, 0, 0)

  const todayEvents = []
  const upcomingByDate = {}

  for (const event of events) {
    for (const ed of event.event_dates) {
      const d = new Date(ed.event_date + 'T00:00:00')
      if (d < today) continue
      const key = ed.event_date

      if (d.getTime() === today.getTime()) {
        todayEvents.push({ ...event, date: ed.event_date, time: ed.event_time })
      } else {
        if (!upcomingByDate[key]) upcomingByDate[key] = []
        upcomingByDate[key].push({ ...event, date: ed.event_date, time: ed.event_time })
      }
    }
  }

  const sortedDates = Object.keys(upcomingByDate).sort()
  return { todayEvents, upcomingByDate, sortedDates }
}

export default function Calendar() {
  const [events, setEvents] = useState([])
  const [loading, setLoading] = useState(true)
  const navigate = useNavigate()

  useEffect(() => {
    async function fetchEvents() {
      const { data, error } = await supabase
        .from('events')
        .select(`
          id, name, description, image_url, rsvp,
          venue:venues(name),
          event_dates(event_date, event_time),
          event_societies(society:societies(name))
        `)
        .order('created_at', { ascending: false })

      if (!error) setEvents(data || [])
      setLoading(false)
    }
    fetchEvents()
  }, [])

  const { todayEvents, upcomingByDate, sortedDates } = groupEvents(events)
  const profile = useProfile()

  return (
    <div style={styles.page}>
      <Header title="CALENDAR" profile={profile} />

      <button onClick={() => navigate('/calendar/add')} style={styles.addButton}>
        + Add Event
      </button>

      {loading && <p style={styles.empty}>Loading…</p>}

      {!loading && todayEvents.length === 0 && sortedDates.length === 0 && (
        <p style={styles.empty}>No upcoming events.</p>
      )}

      {todayEvents.length > 0 && (
        <section>
          <h2 style={styles.dateHeading}>Today</h2>
          {todayEvents.map((e, i) => (
            <EventCard key={i} event={e} navigate={navigate} />
          ))}
        </section>
      )}

      {sortedDates.map(date => (
        <section key={date}>
          <h2 style={styles.dateHeading}>{formatDate(date)}</h2>
          {upcomingByDate[date].map((e, i) => (
            <EventCard key={i} event={e} navigate={navigate} />
          ))}
        </section>
      ))}
    </div>
  )
}

function EventCard({ event, navigate }) {
  return (
    <div style={styles.card} onClick={() => navigate(`/calendar/${event.id}`)}>
      {event.image_url && (
        <img src={event.image_url} alt={event.name} style={styles.cardImage} />
      )}
      <div style={styles.cardBody}>
        <p style={styles.cardTitle}>{event.name}</p>
        {event.venue && <p style={styles.cardSub}>{event.venue.name}</p>}
        {event.time && <p style={styles.cardSub}>{event.time.slice(0, 5)}</p>}
        {event.event_societies?.length > 0 && (
          <p style={styles.cardSub}>
            {event.event_societies.map(es => es.society?.name).filter(Boolean).join(', ')}
          </p>
        )}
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
    flex: 1,
  },
  homeButton: {
    background: 'none',
    border: 'none',
    fontSize: '1.5rem',
    cursor: 'pointer',
    color: 'var(--plum)',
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
  dateHeading: {
    color: 'var(--plum)',
    fontSize: '0.85rem',
    fontWeight: '700',
    letterSpacing: '0.1em',
    textTransform: 'uppercase',
    marginBottom: '0.75rem',
  },
  card: {
    background: 'var(--white)',
    border: '2px solid var(--grey-light)',
    borderRadius: '10px',
    marginBottom: '0.75rem',
    overflow: 'hidden',
    cursor: 'pointer',
    display: 'flex',
    gap: '1rem',
    alignItems: 'center',
  },
  cardImage: {
    width: '80px',
    height: '80px',
    objectFit: 'cover',
    flexShrink: 0,
  },
  cardBody: {
    padding: '0.75rem 0.75rem 0.75rem 0',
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
    color: 'var(--grey-mid)',
    fontSize: '0.85rem',
  },
  empty: {
    color: 'var(--grey-mid)',
    textAlign: 'center',
    marginTop: '2rem',
  },
}