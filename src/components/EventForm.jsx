import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { supabase } from '../supabaseClient'
import Header from './Header'
import useProfile from '../hooks/useProfile'
import ImageUpload from './ImageUpload'

export default function EventForm({ eventId }) {
  const profile = useProfile()
  const navigate = useNavigate()
  const isEdit = Boolean(eventId)

  const [societies, setSocieties] = useState([])
  const [venues, setVenues] = useState([])
  const [name, setName] = useState('')
  const [description, setDescription] = useState('')
  const [venueId, setVenueId] = useState('')
  const [rsvp, setRsvp] = useState('')
  const [selectedSocieties, setSelectedSocieties] = useState([])
  const [dates, setDates] = useState([{ date: '', time: '' }])
  const [loading, setLoading] = useState(false)
  const [fetching, setFetching] = useState(isEdit)
  const [error, setError] = useState('')
  const [imageUrl, setImageUrl] = useState('')

  useEffect(() => {
    async function fetchLookups() {
      const [{ data: s }, { data: v }] = await Promise.all([
        supabase.from('societies').select('id, name').order('name'),
        supabase.from('venues').select('id, name').order('name'),
      ])
      setSocieties(s || [])
      setVenues(v || [])
    }
    fetchLookups()
  }, [])

  useEffect(() => {
    if (!isEdit) return
    async function fetchEvent() {
      const { data } = await supabase
        .from('events')
        .select(`
          id, name, description, venue_id, rsvp, image_url,
          event_dates(event_date, event_time),
          event_societies(society_id)
        `)
        .eq('id', eventId)
        .single()

      if (data) {
        setName(data.name || '')
        setDescription(data.description || '')
        setVenueId(data.venue_id || '')
        setRsvp(data.rsvp || '')
        setSelectedSocieties(data.event_societies.map(es => es.society_id))
        setDates(
          data.event_dates.length > 0
            ? data.event_dates
                .sort((a, b) => a.event_date > b.event_date ? 1 : -1)
                .map(d => ({ date: d.event_date, time: d.event_time?.slice(0, 5) || '' }))
            : [{ date: '', time: '' }]
        )
      }
      setImageUrl(data.image_url || '')
      setFetching(false)
    }
    fetchEvent()
  }, [eventId])

  function toggleSociety(id) {
    setSelectedSocieties(prev =>
      prev.includes(id) ? prev.filter(s => s !== id) : [...prev, id]
    )
  }

  function updateDate(index, field, value) {
    setDates(prev => prev.map((d, i) => i === index ? { ...d, [field]: value } : d))
  }

  function addDate() {
    setDates(prev => [...prev, { date: '', time: '' }])
  }

  function removeDate(index) {
    setDates(prev => prev.filter((_, i) => i !== index))
  }

  async function handleSubmit(e) {
    e.preventDefault()
    if (dates.some(d => !d.date)) {
      setError('Please set a date for every date entry.')
      return
    }
    setLoading(true)
    setError('')

    const { data: { user } } = await supabase.auth.getUser()

    const sortedDates = [...dates].sort((a, b) => a.date > b.date ? 1 : -1)
    const lastDate = new Date(sortedDates[sortedDates.length - 1].date + 'T00:00:00')
    lastDate.setDate(lastDate.getDate() + 1)
    const deleteDate = lastDate.toISOString().split('T')[0]

    const payload = {
      name: name.trim(),
      description: description.trim() || null,
      venue_id: venueId || null,
      rsvp: rsvp.trim() || null,
      delete_date: deleteDate,
      image_url: imageUrl || null,
    }

    let eventDbId = eventId

    if (isEdit) {
      const { error: updateError } = await supabase
        .from('events')
        .update(payload)
        .eq('id', eventId)

      if (updateError) {
        setError('Failed to update event.')
        setLoading(false)
        return
      }

      // Replace dates and societies
      await supabase.from('event_dates').delete().eq('event_id', eventId)
      await supabase.from('event_societies').delete().eq('event_id', eventId)

    } else {
      const { data: event, error: insertError } = await supabase
        .from('events')
        .insert({ ...payload, created_by: user.id })
        .select('id')
        .single()

      if (insertError) {
        setError('Failed to save event.')
        setLoading(false)
        return
      }
      eventDbId = event.id
    }

    await supabase.from('event_dates').insert(
      dates.map(d => ({
        event_id: eventDbId,
        event_date: d.date,
        event_time: d.time || null,
      }))
    )

    if (selectedSocieties.length > 0) {
      await supabase.from('event_societies').insert(
        selectedSocieties.map(sid => ({
          event_id: eventDbId,
          society_id: sid,
        }))
      )
    }

    setLoading(false)
    navigate(isEdit ? `/calendar/${eventDbId}` : '/calendar')
  }

  if (fetching) return <div style={styles.page}><p>Loading…</p></div>

  return (
    <div style={styles.page}>
      <Header title={isEdit ? 'EDIT EVENT' : 'ADD EVENT'} profile={profile} />

      <form onSubmit={handleSubmit} style={styles.form}>
        <label style={styles.label}>Event name *</label>
        <input
          type="text"
          value={name}
          onChange={e => setName(e.target.value)}
          style={styles.input}
          required
        />

        <label style={styles.label}>Description</label>
        <textarea
          value={description}
          onChange={e => setDescription(e.target.value)}
          style={styles.textarea}
          rows={3}
        />

        <label style={styles.label}>Image</label>
        <ImageUpload
          url={imageUrl}
          onUpload={setImageUrl}
          folder="events"
        />

        <label style={styles.label}>Venue</label>
        <select
          value={venueId}
          onChange={e => setVenueId(e.target.value)}
          style={styles.input}
        >
          <option value="">— select venue —</option>
          {venues.map(v => (
            <option key={v.id} value={v.id}>{v.name}</option>
          ))}
        </select>

        <label style={styles.label}>Societies</label>
        <div style={styles.checkGroup}>
          {societies.map(s => (
            <label key={s.id} style={styles.checkLabel}>
              <input
                type="checkbox"
                checked={selectedSocieties.includes(s.id)}
                onChange={() => toggleSociety(s.id)}
                style={styles.checkbox}
              />
              {s.name}
            </label>
          ))}
        </div>

        <label style={styles.label}>Dates *</label>
        {dates.map((d, i) => (
          <div key={i} style={styles.dateRow}>
            <input
              type="date"
              value={d.date}
              onChange={e => updateDate(i, 'date', e.target.value)}
              style={{ ...styles.input, flex: 1 }}
              required
            />
            <input
              type="time"
              value={d.time}
              onChange={e => updateDate(i, 'time', e.target.value)}
              style={{ ...styles.input, flex: 1 }}
            />
            {dates.length > 1 && (
              <button
                type="button"
                onClick={() => removeDate(i)}
                style={styles.removeButton}
              >✕</button>
            )}
          </div>
        ))}
        <button type="button" onClick={addDate} style={styles.addDateButton}>
          + Add another date
        </button>

        <label style={styles.label}>RSVP link or email</label>
        <input
          type="text"
          value={rsvp}
          onChange={e => setRsvp(e.target.value)}
          style={styles.input}
          placeholder="https:// or email address"
        />

        {error && <p style={styles.error}>{error}</p>}

        <button type="submit" style={styles.button} disabled={loading}>
          {loading ? 'Saving…' : isEdit ? 'SAVE CHANGES' : 'SAVE EVENT'}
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
    gap: '1.5rem',
  },
  form: {
    display: 'flex',
    flexDirection: 'column',
    gap: '0.5rem',
  },
  label: {
    color: 'var(--plum)',
    fontWeight: '700',
    fontSize: '0.85rem',
    letterSpacing: '0.05em',
    marginTop: '0.75rem',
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
  textarea: {
    width: '100%',
    padding: '0.85rem 1rem',
    border: '2px solid var(--plum)',
    borderRadius: '6px',
    fontSize: '1rem',
    background: 'var(--white)',
    color: 'var(--text)',
    outline: 'none',
    resize: 'vertical',
    fontFamily: 'inherit',
  },
  checkGroup: {
    display: 'flex',
    flexDirection: 'column',
    gap: '0.5rem',
    padding: '0.5rem 0',
  },
  checkLabel: {
    display: 'flex',
    alignItems: 'center',
    gap: '0.5rem',
    fontSize: '0.95rem',
    color: 'var(--text)',
    cursor: 'pointer',
  },
  checkbox: {
    accentColor: 'var(--plum)',
    width: '18px',
    height: '18px',
  },
  dateRow: {
    display: 'flex',
    gap: '0.5rem',
    alignItems: 'center',
  },
  removeButton: {
    background: 'none',
    border: 'none',
    color: 'var(--grey-mid)',
    cursor: 'pointer',
    fontSize: '1rem',
    padding: '0.5rem',
  },
  addDateButton: {
    background: 'none',
    border: 'none',
    color: 'var(--gold)',
    fontWeight: '700',
    cursor: 'pointer',
    fontSize: '0.9rem',
    textAlign: 'left',
    padding: '0.25rem 0',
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
    marginTop: '1rem',
  },
  error: {
    color: '#c0392b',
    fontSize: '0.875rem',
  },
}