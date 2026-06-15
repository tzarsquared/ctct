import { useNavigate } from 'react-router-dom'
import Header from '../components/Header'
import useProfile from '../hooks/useProfile'

const tiles = [
  { label: 'Calendar',  path: '/calendar',  emoji: '📅' },
  { label: 'Appeals',   path: '/appeals',   emoji: '📣' },
  { label: 'Societies', path: '/societies', emoji: '🎭' },
  { label: 'Venues',    path: '/venues',    emoji: '🏛️' },
]

export default function Home() {
  const profile = useProfile()
  const navigate = useNavigate()

  return (
    <div style={styles.page}>
      <Header title=" " profile={profile} />
      <div style={styles.grid}>
        {tiles.map(tile => (
          <button
            key={tile.path}
            onClick={() => navigate(tile.path)}
            style={styles.tile}
          >
            <span style={styles.tileEmoji}>{tile.emoji}</span>
            <span style={styles.tileLabel}>{tile.label}</span>
          </button>
        ))}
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
    gap: '2rem',
  },
  grid: {
    display: 'grid',
    gridTemplateColumns: '1fr 1fr',
    gap: '1rem',
    marginTop: '1rem',
  },
  tile: {
    background: 'var(--white)',
    border: '2px solid var(--plum)',
    borderRadius: '12px',
    padding: '2rem 1rem',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    gap: '0.75rem',
    cursor: 'pointer',
  },
  tileEmoji: { fontSize: '2.5rem' },
  tileLabel: {
    color: 'var(--plum)',
    fontWeight: '700',
    fontSize: '1rem',
    letterSpacing: '0.05em',
  },
}