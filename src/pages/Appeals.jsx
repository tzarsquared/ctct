import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { supabase } from '../supabaseClient'
import Header from '../components/Header'
import useProfile from '../hooks/useProfile'

const TYPE_LABELS = {
  prop: 'Prop',
  costume: 'Costume',
  'set piece': 'Set Piece',
  skill: 'Skill',
  'team member': 'Team Member',
  performer: 'Performer',
}

export default function Appeals() {
  const profile = useProfile()
  const navigate = useNavigate()
  const [appeals, setAppeals] = useState([])
  const [showClosed, setShowClosed] = useState(false)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function fetchAppeals() {
      const { data, error } = await supabase
        .from('appeals')
        .select(`
          id, type, description, deadline, closed,
          society:societies(name)
        `)
        .order('deadline', { ascending: true })

      if (!error) setAppeals(data || [])
      setLoading(false)
    }
    fetchAppeals()
  }, [])

  const open   = appeals.filter(a => !a.closed)
  const closed = appeals.filter(a => a.closed)

  return (
    <div style={styles.page}>
      <Header title="APPEALS" profile={profile} />

      <button onClick={() => navigate('/appeals/add')} style={styles.addButton}>
        + Add Appeal
      </button>

      {loading && <p style={styles.empty}>Loading…</p>}

      {!loading && open.length === 0 && (
        <p style={styles.empty}>No open appeals.</p>
      )}

      {open.map(a => (
        <AppealCard key={a.id} appeal={a} navigate={navigate} />
      ))}

      {closed.length > 0 && (
        <>
          <button
            onClick={() => setShowClosed(p => !p)}
            style={styles.toggleButton}
          >
            {showClosed ? 'Hide' : 'Show'} closed appeals ({closed.length})
          </button>
          {showClosed && closed.map(a => (
            <AppealCard key={a.id} appeal={a} navigate={navigate} />
          ))}
        </>
      )}
    </div>
  )
}

function AppealCard({ appeal, navigate }) {
  const overdue = !appeal.closed && new Date(appeal.deadline) < new Date()
  return (
    <div
      style={{
        ...styles.card,
        opacity: appeal.closed ? 0.6 : 1,
        borderColor: overdue ? '#c0392b' : 'var(--grey-light)',
      }}
      onClick={() => navigate(`/appeals/${appeal.id}`)}
    >
      <div style={styles.cardTop}>
        <span style={styles.typeTag}>{appeal.type}</span>
        {appeal.closed && <span style={styles.closedTag}>Closed</span>}
        {overdue && <span style={styles.overdueTag}>Overdue</span>}
      </div>
      <p style={styles.cardTitle}>{appeal.description.length > 80
        ? appeal.description.slice(0, 80) + '…'
        : appeal.description}
      </p>
      <p style={styles.cardSub}>
        {appeal.society?.name} · Deadline: {new Date(appeal.deadline + 'T00:00:00').toLocaleDateString('en-ZA')}
      </p>
    </div>
  )
}

const styles = {
  page: { minHeight: '100vh', display: 'flex', flexDirection: 'column', padding: '2rem', gap: '1rem' },
  addButton: { alignSelf: 'flex-end', background: 'var(--gold)', color: 'var(--white)', border: 'none', borderRadius: '6px', padding: '0.5rem 1rem', fontWeight: '700', cursor: 'pointer', fontSize: '0.9rem' },
  card: { background: 'var(--white)', border: '2px solid var(--grey-light)', borderRadius: '10px', padding: '1rem', cursor: 'pointer', display: 'flex', flexDirection: 'column', gap: '0.4rem' },
  cardTop: { display: 'flex', gap: '0.5rem', alignItems: 'center' },
  typeTag: { background: 'var(--plum)', color: 'var(--white)', fontSize: '0.75rem', fontWeight: '700', padding: '0.2rem 0.6rem', borderRadius: '20px', textTransform: 'uppercase', letterSpacing: '0.05em' },
  closedTag: { background: 'var(--grey-light)', color: 'var(--grey-mid)', fontSize: '0.75rem', fontWeight: '700', padding: '0.2rem 0.6rem', borderRadius: '20px', textTransform: 'uppercase' },
  overdueTag: { background: '#fdf0ee', color: '#c0392b', fontSize: '0.75rem', fontWeight: '700', padding: '0.2rem 0.6rem', borderRadius: '20px', textTransform: 'uppercase' },
  cardTitle: { color: 'var(--text)', fontSize: '0.95rem', lineHeight: '1.4' },
  cardSub: { color: 'var(--grey-mid)', fontSize: '0.8rem' },
  toggleButton: { background: 'none', border: 'none', color: 'var(--plum)', fontWeight: '700', cursor: 'pointer', fontSize: '0.875rem', textAlign: 'left', padding: '0.5rem 0', textDecoration: 'underline' },
  empty: { color: 'var(--grey-mid)', textAlign: 'center', marginTop: '2rem' },
}