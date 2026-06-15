import { useState, useEffect } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { supabase } from '../supabaseClient'
import Header from '../components/Header'
import useProfile from '../hooks/useProfile'

const APPEAL_TYPES = ['prop', 'costume', 'set piece', 'skill', 'team member', 'performer']

export default function AppealEdit() {
  const { id } = useParams()
  const isAdd = !id
  const profile = useProfile()
  const navigate = useNavigate()

  const [societies, setSocieties] = useState([])
  const [societyId, setSocietyId] = useState('')
  const [type, setType] = useState('prop')
  const [description, setDescription] = useState('')
  const [deadline, setDeadline] = useState('')
  const [contactName, setContactName] = useState('')
  const [contactEmail, setContactEmail] = useState('')
  const [contactPhone, setContactPhone] = useState('')
  const [loading, setLoading] = useState(false)
  const [fetching, setFetching] = useState(!isAdd)
  const [error, setError] = useState('')

  useEffect(() => {
    async function fetchSocieties() {
      const { data } = await supabase.from('societies').select('id, name').order('name')
      setSocieties(data || [])
    }
    fetchSocieties()
  }, [])

  useEffect(() => {
    if (isAdd) return
    async function fetchAppeal() {
      const { data } = await supabase
        .from('appeals')
        .select('*')
        .eq('id', id)
        .single()

      if (data) {
        setSocietyId(data.society_id || '')
        setType(data.type || 'prop')
        setDescription(data.description || '')
        setDeadline(data.deadline || '')
        setContactName(data.contact_name || '')
        setContactEmail(data.contact_email || '')
        setContactPhone(data.contact_phone || '')
      }
      setFetching(false)
    }
    fetchAppeal()
  }, [id])

  async function handleSubmit(e) {
    e.preventDefault()
    console.log('id:', id, 'isAdd:', isAdd)
    setLoading(true)
    setError('')

    const { data: { user } } = await supabase.auth.getUser()

    const payload = {
      society_id: societyId,
      type,
      description: description.trim(),
      deadline,
      contact_name: contactName.trim(),
      contact_email: contactEmail.trim(),
      contact_phone: contactPhone.trim() || null,
    }

    let appealId = id

    if (isAdd) {
      const { data, error: insertError } = await supabase
        .from('appeals')
        .insert({ ...payload, created_by: user.id })
        .select('id')
        .single()

      if (insertError) { setError('Failed to save.'); setLoading(false); return }
      appealId = data.id
    } else {
      const { error: updateError } = await supabase
        .from('appeals')
        .update(payload)
        .eq('id', id)

      if (updateError) { setError('Failed to save.'); setLoading(false); return }
    }

    setLoading(false)
    navigate(`/appeals/${appealId}`)
  }

  if (fetching) return <div style={styles.page}><p>Loading…</p></div>

  return (
    <div style={styles.page}>
      <Header title={isAdd ? 'ADD APPEAL' : 'EDIT APPEAL'} profile={profile} />

      <form onSubmit={handleSubmit} style={styles.form}>
        <label style={styles.label}>Society *</label>
        <select value={societyId} onChange={e => setSocietyId(e.target.value)} style={styles.input} required>
          <option value="">— select society —</option>
          {societies.map(s => (
            <option key={s.id} value={s.id}>{s.name}</option>
          ))}
        </select>

        <label style={styles.label}>Type *</label>
        <select value={type} onChange={e => setType(e.target.value)} style={styles.input}>
          {APPEAL_TYPES.map(t => (
            <option key={t} value={t}>{t.charAt(0).toUpperCase() + t.slice(1)}</option>
          ))}
        </select>

        <label style={styles.label}>Description *</label>
        <textarea
          value={description}
          onChange={e => setDescription(e.target.value)}
          style={styles.textarea}
          rows={4}
          placeholder="Describe what you need in as much detail as possible"
          required
        />

        <label style={styles.label}>Deadline *</label>
        <input
          type="date"
          value={deadline}
          onChange={e => setDeadline(e.target.value)}
          style={styles.input}
          required
        />

        <h3 style={styles.sectionTitle}>Contact details</h3>
        <label style={styles.label}>Name *</label>
        <input type="text" value={contactName} onChange={e => setContactName(e.target.value)} style={styles.input} required />

        <label style={styles.label}>Email *</label>
        <input type="email" value={contactEmail} onChange={e => setContactEmail(e.target.value)} style={styles.input} required />

        <label style={styles.label}>Phone</label>
        <input type="tel" value={contactPhone} onChange={e => setContactPhone(e.target.value)} style={styles.input} />

        {error && <p style={styles.error}>{error}</p>}

        <button type="submit" style={styles.button} disabled={loading}>
          {loading ? 'Saving…' : isAdd ? 'SAVE APPEAL' : 'SAVE CHANGES'}
        </button>
      </form>
    </div>
  )
}

const styles = {
  page: { minHeight: '100vh', display: 'flex', flexDirection: 'column', padding: '2rem', gap: '1.5rem' },
  form: { display: 'flex', flexDirection: 'column', gap: '0.5rem' },
  label: { color: 'var(--plum)', fontWeight: '700', fontSize: '0.85rem', letterSpacing: '0.05em', marginTop: '0.75rem' },
  sectionTitle: { color: 'var(--plum)', fontSize: '1rem', fontWeight: '900', marginTop: '1.5rem', paddingTop: '1rem', borderTop: '1px solid var(--grey-light)' },
  input: { width: '100%', padding: '0.85rem 1rem', border: '2px solid var(--plum)', borderRadius: '6px', fontSize: '1rem', background: 'var(--white)', color: 'var(--text)', outline: 'none' },
  textarea: { width: '100%', padding: '0.85rem 1rem', border: '2px solid var(--plum)', borderRadius: '6px', fontSize: '1rem', background: 'var(--white)', color: 'var(--text)', outline: 'none', resize: 'vertical', fontFamily: 'inherit' },
  button: { width: '100%', padding: '0.85rem', background: 'var(--plum)', color: 'var(--white)', border: 'none', borderRadius: '6px', fontSize: '1rem', fontWeight: '700', letterSpacing: '0.1em', cursor: 'pointer', marginTop: '1rem' },
  error: { color: '#c0392b', fontSize: '0.875rem' },
}