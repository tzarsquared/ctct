import { useNavigate } from 'react-router-dom'

export default function Header({ title, profile }) {
  const navigate = useNavigate()

  return (
    <div style={styles.header}>
      <img
        src="/ctct-square.svg"
        alt="CTCT"
        style={styles.logo}
        onClick={() => navigate('/home')}
      />
      {title && <h1 style={styles.title}>{title}</h1>}
      <button onClick={() => navigate('/profile')} style={styles.avatarButton}>
        {profile?.avatar_url
          ? <img src={profile.avatar_url} alt="profile" style={styles.avatar} />
          : <div style={styles.avatarDefault}>
              {profile?.name?.charAt(0).toUpperCase() || '?'}
            </div>
        }
      </button>
    </div>
  )
}

const styles = {
  header: {
    display: 'flex',
    alignItems: 'center',
    gap: '1rem',
  },
  logo: {
    width: '70px',
    cursor: 'pointer',
    flexShrink: 0,
  },
  title: {
    color: 'var(--plum)',
    fontSize: '2rem',
    fontWeight: '900',
    letterSpacing: '0.05em',
    flex: 1,
  },
  avatarButton: {
    background: 'none',
    border: 'none',
    cursor: 'pointer',
    padding: 0,
    flexShrink: 0,
  },
  avatar: {
    width: '44px',
    height: '44px',
    borderRadius: '50%',
    objectFit: 'cover',
    border: '2px solid var(--plum)',
  },
  avatarDefault: {
    width: '44px',
    height: '44px',
    borderRadius: '50%',
    background: 'var(--plum)',
    color: 'var(--white)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontSize: '1.2rem',
    fontWeight: '700',
    border: '2px solid var(--gold)',
  },
}