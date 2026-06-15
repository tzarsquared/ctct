import { useState, useEffect } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { supabase } from '../supabaseClient'
import Header from '../components/Header'
import useProfile from '../hooks/useProfile'
import ImageUpload from '../components/ImageUpload'

export default function VenueEdit() {
  const { id } = useParams()
  const isAdd = !id
  const profile = useProfile()
  const navigate = useNavigate()

  const [name, setName] = useState('')
  const [logoUrl, setLogoUrl] = useState('')
  const [website, setWebsite] = useState('')
  const [address, setAddress] = useState('')
  const [imageUrl, setImageUrl] = useState('')
  const [description, setDescription] = useState('')
  const [contacts, setContacts] = useState([{ name: '', email: '' }])
  const [socials, setSocials] = useState([{ site: 'Instagram', handle: '' }])
  const [loading, setLoading] = useState(false)
  const [fetching, setFetching] = useState(!isAdd)
  const [error, setError] = useState('')

  useEffect(() => {
    if (isAdd) return
    async function fetchVenue() {
      const { data } = await supabase
        .from('venues')
        .select(`*, venue_contacts(*), venue_socials(*)`)
        .eq('id', id)
        .single()

      if (data) {
        setName(data.name || '')
        setLogoUrl(data.logo_url || '')
        setWebsite(data.website || '')
        setAddress(data.address || '')
        setImageUrl(data.image_url || '')
        setDescription(data.description || '')
        if (data.venue_contacts?.length > 0) setContacts(data.venue_contacts)
        if (data.venue_socials?.length > 0) setSocials(data.venue_socials)
      }
      setFetching(false)
    }
    fetchVenue()
  }, [id])

  function updateContact(i, field, value) {
    setContacts(prev => prev.map((c, idx) => idx === i ? { ...c, [field]: value } : c))
  }

  function updateSocial(i, field, value) {
    setSocials(prev => prev.map((s, idx) => idx === i ? { ...s, [field]: value } : s))
  }

  async function handleSubmit(e) {
    e.preventDefault()
    setLoading(true)
    setError('')

    const payload = {
      name: name.trim(),
      logo_url: logoUrl || null,
      website: website.trim() || null,
      address: address.trim(),
      image_url: imageUrl || null,
      description: description.trim() || null,
    }

    let venueId = id

    if (isAdd) {
      const { data, error: insertError } = await supabase
        .from('venues')
        .insert(payload)
        .select('id')
        .single()

      if (insertError) { setError('Failed to save.'); setLoading(false); return }
      venueId = data.id
    } else {
      const { error: updateError } = await supabase
        .from('venues')
        .update(payload)
        .eq('id', id)

      if (updateError) { setError('Failed to save.'); setLoading(false); return }

      await supabase.from('venue_contacts').delete().eq('venue_id', id)
      await supabase.from('venue_socials').delete().eq('venue_id', id)
    }

    const validContacts = contacts.filter(c => c.name && c.email)
    if (validContacts.length > 0) {
      await supabase.from('venue_contacts').insert(
        validContacts.map(c => ({ name: c.name, email: c.email, venue_id: venueId }))
      )
    }

    const validSocials = socials.filter(s => s.handle)
    if (validSocials.length > 0) {
      await supabase.from('venue_socials').insert(
        validSocials.map(s => ({ site: s.site, handle: s.handle, venue_id: venueId }))
      )
    }

    setLoading(false)
    navigate(`/venues/${venueId}`)
  }

  if (fetching) return <div style={styles.page}><p>Loading…</p></div>

  return (
    <div style={styles.page}>
      <Header title={isAdd ? 'ADD VENUE' : 'EDIT VENUE'} profile={profile} />

      <form onSubmit={handleSubmit} style={styles.form}>
        <label style={styles.label}>Logo</label>
        <ImageUpload url={logoUrl} onUpload={setLogoUrl} folder="venues" />

        <label style={styles.label}>Name *</label>
        <input type="text" value={name} onChange={e => setName(e.target.value)} style={styles.input} required />

        <label style={styles.label}>Address *</label>
        <input type="text" value={address} onChange={e => setAddress(e.target.value)} style={styles.input} required />

        <label style={styles.label}>Venue image</label>
        <ImageUpload url={imageUrl} onUpload={setImageUrl} folder="venues" />

        <label style={styles.label}>Website</label>
        <input type="text" value={website} onChange={e => setWebsite(e.target.value)} style={styles.input} placeholder="https://" />

        <label style={styles.label}>Description</label>
        <textarea value={description} onChange={e => setDescription(e.target.value)} style={styles.textarea} rows={3} />

        <h3 style={styles.sectionTitle}>Contacts</h3>
        {contacts.map((c, i) => (
          <div key={i} style={styles.subSection}>
            <input placeholder="Name" value={c.name} onChange={e => updateContact(i, 'name', e.target.value)} style={styles.input} />
            <input placeholder="Email" type="email" value={c.email} onChange={e => updateContact(i, 'email', e.target.value)} style={styles.input} />
            {contacts.length > 1 && (
              <button type="button" onClick={() => setContacts(prev => prev.filter((_, idx) => idx !== i))} style={styles.removeButton}>
                Remove contact
              </button>
            )}
          </div>
        ))}
        <button type="button" onClick={() => setContacts(prev => [...prev, { name: '', email: '' }])} style={styles.addMoreButton}>
          + Add contact
        </button>

        <h3 style={styles.sectionTitle}>Social Media</h3>
        {socials.map((s, i) => (
          <div key={i} style={styles.socialRow}>
            <select value={s.site} onChange={e => updateSocial(i, 'site', e.target.value)} style={{ ...styles.input, flex: 1 }}>
              <option>Instagram</option>
              <option>Facebook</option>
              <option>TikTok</option>
            </select>
            <input placeholder="handle (no @)" value={s.handle} onChange={e => updateSocial(i, 'handle', e.target.value)} style={{ ...styles.input, flex: 2 }} />
            {socials.length > 1 && (
              <button type="button" onClick={() => setSocials(prev => prev.filter((_, idx) => idx !== i))} style={styles.removeButton}>✕</button>
            )}
          </div>
        ))}
        <button type="button" onClick={() => setSocials(prev => [...prev, { site: 'Instagram', handle: '' }])} style={styles.addMoreButton}>
          + Add social
        </button>

        {error && <p style={styles.error}>{error}</p>}

        <button type="submit" style={styles.button} disabled={loading}>
          {loading ? 'Saving…' : isAdd ? 'SAVE VENUE' : 'SAVE CHANGES'}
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
  subSection: { display: 'flex', flexDirection: 'column', gap: '0.5rem', padding: '1rem', background: 'var(--white)', borderRadius: '8px', border: '1px solid var(--grey-light)' },
  socialRow: { display: 'flex', gap: '0.5rem', alignItems: 'center' },
  removeButton: { background: 'none', border: 'none', color: '#c0392b', cursor: 'pointer', fontSize: '0.875rem', padding: '0.25rem 0', textAlign: 'left' },
  addMoreButton: { background: 'none', border: 'none', color: 'var(--gold)', fontWeight: '700', cursor: 'pointer', fontSize: '0.9rem', textAlign: 'left', padding: '0.25rem 0' },
  button: { width: '100%', padding: '0.85rem', background: 'var(--plum)', color: 'var(--white)', border: 'none', borderRadius: '6px', fontSize: '1rem', fontWeight: '700', letterSpacing: '0.1em', cursor: 'pointer', marginTop: '1rem' },
  error: { color: '#c0392b', fontSize: '0.875rem' },
}