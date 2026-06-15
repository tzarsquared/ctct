import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { supabase } from '../supabaseClient'
import Header from '../components/Header'
import ImageUpload from '../components/ImageUpload'
import SocialIcon from '../components/SocialIcon'

const SOCIAL_OPTIONS = ['Instagram', 'Facebook', 'TikTok']

export default function Profile() {
  const [profile, setProfile] = useState(null)
  const [memberships, setMemberships] = useState([])
  const [name, setName] = useState('')
  const [avatarUrl, setAvatarUrl] = useState('')
  const [socials, setSocials] = useState([])
  const [editing, setEditing] = useState(false)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const navigate = useNavigate()

  useEffect(() => {
    fetchProfile()
  }, [])

  async function fetchProfile() {
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) { navigate('/'); return }

    const { data } = await supabase
      .from('profiles')
      .select(`
        *,
        user_socials(id, site, handle),
        memberships(status, term_end, society:societies(name))
      `)
      .eq('id', user.id)
      .single()

    setProfile(data)
    setName(data.name || '')
    setAvatarUrl(data.avatar_url || '')
    setSocials(data.user_socials || [])
    setMemberships(data.memberships || [])
    setLoading(false)
  }

  function updateSocial(i, field, value) {
    setSocials(prev => prev.map((s, idx) => idx === i ? { ...s, [field]: value } : s))
  }

  async function handleSave() {
    setSaving(true)

    await supabase
      .from('profiles')
      .update({ name: name.trim(), avatar_url: avatarUrl || null })
      .eq('id', profile.id)

    await supabase.from('user_socials').delete().eq('user_id', profile.id)

    const validSocials = socials.filter(s => s.handle)
    if (validSocials.length > 0) {
      await supabase.from('user_socials').insert(
        validSocials.map(s => ({ site: s.site, handle: s.handle, user_id: profile.id }))
      )
    }

    setSaving(false)
    setEditing(false)
    fetchProfile()
  }

  async function handleLogout() {
    await supabase.auth.signOut()
    navigate('/')
  }

  if (loading) return <div style={styles.page}><p>Loading…</p></div>

  return (
    <div style={styles.page}>
      <Header title="PROFILE" profile={profile} />

      <div style={styles.avatarBlock}>
        {editing ? (
          <ImageUpload url={avatarUrl} onUpload={setAvatarUrl} folder="avatars" />
        ) : (
          profile.avatar_url
            ? <img src={profile.avatar_url} alt="avatar" style={styles.avatar} />
            : <div style={styles.avatarDefault}>{profile.name?.charAt(0).toUpperCase()}</div>
        )}

        {editing ? (
          <input
            type="text"
            value={name}
            onChange={e => setName(e.target.value)}
            style={styles.nameInput}
          />
        ) : (
          <p style={styles.name}>{profile.name}</p>
        )}
        <p style={styles.email}>{profile.email}</p>
      </div>

      {memberships.length > 0 && (
        <div style={styles.section}>
          <h3 style={styles.sectionTitle}>Society memberships</h3>
          {memberships.map((m, i) => (
            <p key={i} style={styles.meta}>
              {m.society?.name} — {m.status}
              {m.term_end && ` (until ${new Date(m.term_end).toLocaleDateString('en-ZA')})`}
            </p>
          ))}
        </div>
      )}

      <div style={styles.section}>
        <h3 style={styles.sectionTitle}>Social media</h3>
        {editing ? (
          <>
            {socials.map((s, i) => (
              <div key={i} style={styles.socialRow}>
                <select
                  value={s.site}
                  onChange={e => updateSocial(i, 'site', e.target.value)}
                  style={{ ...styles.input, flex: 1 }}
                >
                  {SOCIAL_OPTIONS.map(opt => <option key={opt}>{opt}</option>)}
                </select>
                <input
                  placeholder="handle (no @)"
                  value={s.handle}
                  onChange={e => updateSocial(i, 'handle', e.target.value)}
                  style={{ ...styles.input, flex: 2 }}
                />
                <button
                  type="button"
                  onClick={() => setSocials(prev => prev.filter((_, idx) => idx !== i))}
                  style={styles.removeButton}
                >✕</button>
              </div>
            ))}
            <button
              type="button"
              onClick={() => setSocials(prev => [...prev, { site: 'Instagram', handle: '' }])}
              style={styles.addMoreButton}
            >
              + Add social
            </button>
          </>
        ) : (
          socials.length > 0
            ? <div style={styles.iconRow}>
                {socials.map((s, i) => <SocialIcon key={i} site={s.site} handle={s.handle} />)}
              </div>
            : <p style={styles.meta}>No social links added.</p>
        )}
      </div>

      {editing ? (
        <div style={styles.actionRow}>
          <button onClick={handleSave} style={styles.saveButton} disabled={saving}>
            {saving ? 'Saving…' : 'Save changes'}
          </button>
          <button onClick={() => setEditing(false)} style={styles.cancelButton}>
            Cancel
          </button>
        </div>
      ) : (
        <button onClick={() => setEditing(true)} style={styles.editButton}>
          Edit profile
        </button>
      )}

      <button onClick={handleLogout} style={styles.logoutButton}>
        Log out
      </button>
    </div>
  )
}

const styles = {
  page: { minHeight: '100vh', display: 'flex', flexDirection: 'column', padding: '2rem', gap: '1.5rem' },
  avatarBlock: { display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0.5rem', padding: '1rem 0' },
  avatar: { width: '80px', height: '80px', borderRadius: '50%', objectFit: 'cover', border: '3px solid var(--plum)' },
  avatarDefault: { width: '80px', height: '80px', borderRadius: '50%', background: 'var(--plum)', color: 'var(--white)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '2rem', fontWeight: '700', border: '3px solid var(--gold)' },
  name: { color: 'var(--plum)', fontWeight: '700', fontSize: '1.2rem', marginTop: '0.5rem' },
  nameInput: { color: 'var(--plum)', fontWeight: '700', fontSize: '1.2rem', textAlign: 'center', border: '2px solid var(--plum)', borderRadius: '6px', padding: '0.4rem', marginTop: '0.5rem' },
  email: { color: 'var(--grey-mid)', fontSize: '0.9rem' },
  section: { display: 'flex', flexDirection: 'column', gap: '0.5rem', paddingTop: '1rem', borderTop: '1px solid var(--grey-light)' },
  sectionTitle: { color: 'var(--plum)', fontSize: '0.85rem', fontWeight: '700', letterSpacing: '0.08em', textTransform: 'uppercase' },
  meta: { color: 'var(--text)', fontSize: '0.9rem' },
  iconRow: { display: 'flex', gap: '1rem' },
  socialRow: { display: 'flex', gap: '0.5rem', alignItems: 'center' },
  input: { width: '100%', padding: '0.85rem 1rem', border: '2px solid var(--plum)', borderRadius: '6px', fontSize: '1rem', background: 'var(--white)', color: 'var(--text)', outline: 'none' },
  removeButton: { background: 'none', border: 'none', color: '#c0392b', cursor: 'pointer', fontSize: '0.875rem', padding: '0.5rem' },
  addMoreButton: { background: 'none', border: 'none', color: 'var(--gold)', fontWeight: '700', cursor: 'pointer', fontSize: '0.9rem', textAlign: 'left', padding: '0.25rem 0' },
  actionRow: { display: 'flex', gap: '0.75rem' },
  saveButton: { flex: 1, padding: '0.85rem', background: 'var(--plum)', color: 'var(--white)', border: 'none', borderRadius: '6px', fontWeight: '700', cursor: 'pointer' },
  cancelButton: { flex: 1, padding: '0.85rem', background: 'var(--white)', color: 'var(--plum)', border: '2px solid var(--plum)', borderRadius: '6px', fontWeight: '700', cursor: 'pointer' },
  editButton: { width: '100%', padding: '0.85rem', background: 'var(--white)', color: 'var(--plum)', border: '2px solid var(--plum)', borderRadius: '6px', fontWeight: '700', cursor: 'pointer' },
  logoutButton: { width: '100%', padding: '0.85rem', background: 'var(--white)', color: '#c0392b', border: '2px solid #c0392b', borderRadius: '6px', fontWeight: '700', cursor: 'pointer', marginTop: '0.5rem' },
}