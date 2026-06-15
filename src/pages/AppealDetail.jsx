import { useState, useEffect } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { supabase } from '../supabaseClient'
import Header from '../components/Header'
import useProfile from '../hooks/useProfile'

export default function AppealDetail() {
  const { id } = useParams()
  const profile = useProfile()
  const navigate = useNavigate()
  const [appeal, setAppeal] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function fetchAppeal() {
      const { data, error } = await supabase
        .from('appeals')
        .select(`
          id, type, description, deadline, closed, created_by,
          contact_name, contact_email, contact_phone,
          society:societies(name)
        `)
        .eq('id', id)
        .single()

      if (!error) setAppeal(data)
      setLoading(false)
    }
    fetchAppeal()
  }, [id])

  async function toggleClosed() {
    const { data } = await supabase
      .from('appeals')
      .update({ closed: !appeal.closed })
      .eq('id', id)
      .select()
      .single()
    if (data) setAppeal(data)
  }

  async function handleDelete() {
    if (!confirm('Delete this appeal?')) return
    await supabase.from('appeals').delete().eq('id', id)
    navigate('/appeals')
  }

  if (loading) return <div style={styles.page}><p>Loading…</p></div>
  if (!appeal) return <div style={styles.page}><p>Appeal not found.</p></div>

  const overdue = !appeal.closed && new Date(appeal.deadline) < new Date()

  return (
    <div style={styles.page}>
      <Header title="" profile={profile} />

      <div style={styles.tagRow}>
        <span style={styles.typeTag}>{appeal.type}</span>
        {appeal.closed && <span style={styles.closedTag}>Closed</span>}
        {overdue && <span style={styles.overdueTag}>Overdue</span>}
      </div>

      <p style={styles.description}>{appeal.description}</p>

      <div style={styles.section}>
        <p style={styles.meta}>🎭 {appeal.society?.name}</p>
        <p style={styles.meta}>
          📅 Deadline: {new Date(appeal.deadline + 'T00:00:00').toLocaleDateString('en-ZA', {
            weekday: 'long', day: 'numeric', month: 'long', year: 'numeric'
          })}
        </p>
      </div>

      <div style={styles.section}>
        <h3 style={styles.sectionTitle}>Contact</h3>
        <p style={styles.contactName}>{appeal.contact_name}</p>
        <a href={`mailto:${appeal.contact_email}`} style={styles.link}>{appeal.contact_email}</a>
        {appeal.contact_phone && (
          <a href={`tel:${appeal.contact_phone}`} style={styles.link}>{appeal.contact_phone}</a>
        )}
      </div>

      <div style={styles.ownerActions}>
        <button
          onClick={() => navigate(`/appeals/${id}/edit`)}
          style={styles.editButton}
        >
          Edit
        </button>
        <button onClick={toggleClosed} style={styles.closeButton}>
          {appeal.closed ? 'Reopen' : 'Close'}
        </button>
        <button onClick={handleDelete} style={styles.deleteButton}>
          Delete
        </button>
      </div>

    </div>
  )
}

const styles = {
  page: { minHeight: '100vh', display: 'flex', flexDirection: 'column', padding: '2rem', gap: '1.5rem' },
  tagRow: { display: 'flex', gap: '0.5rem', alignItems: 'center' },
  typeTag: { background: 'var(--plum)', color: 'var(--white)', fontSize: '0.75rem', fontWeight: '700', padding: '0.2rem 0.6rem', borderRadius: '20px', textTransform: 'uppercase', letterSpacing: '0.05em' },
  closedTag: { background: 'var(--grey-light)', color: 'var(--grey-mid)', fontSize: '0.75rem', fontWeight: '700', padding: '0.2rem 0.6rem', borderRadius: '20px', textTransform: 'uppercase' },
  overdueTag: { background: '#fdf0ee', color: '#c0392b', fontSize: '0.75rem', fontWeight: '700', padding: '0.2rem 0.6rem', borderRadius: '20px', textTransform: 'uppercase' },
  description: { color: 'var(--text)', lineHeight: '1.6', fontSize: '0.95rem' },
  section: { display: 'flex', flexDirection: 'column', gap: '0.4rem', paddingTop: '1rem', borderTop: '1px solid var(--grey-light)' },
  sectionTitle: { color: 'var(--plum)', fontSize: '0.85rem', fontWeight: '700', letterSpacing: '0.08em', textTransform: 'uppercase' },
  meta: { color: 'var(--text)', fontSize: '0.9rem' },
  contactName: { color: 'var(--plum)', fontWeight: '700', fontSize: '0.95rem' },
  link: { color: 'var(--plum)', fontSize: '0.9rem' },
  ownerActions: { display: 'flex', gap: '0.75rem', marginTop: '0.5rem' },
  editButton: { flex: 1, padding: '0.75rem', background: 'var(--white)', color: 'var(--plum)', border: '2px solid var(--plum)', borderRadius: '6px', fontWeight: '700', cursor: 'pointer' },
  closeButton: { flex: 1, padding: '0.75rem', background: 'var(--white)', color: 'var(--gold)', border: '2px solid var(--gold)', borderRadius: '6px', fontWeight: '700', cursor: 'pointer' },
  deleteButton: { flex: 1, padding: '0.75rem', background: 'var(--white)', color: '#c0392b', border: '2px solid #c0392b', borderRadius: '6px', fontWeight: '700', cursor: 'pointer' },
}