import { useState } from 'react'
import { supabase } from '../supabaseClient'

export default function ImageUpload({ url, onUpload, folder = 'events' }) {
  const [uploading, setUploading] = useState(false)

  async function handleFileChange(e) {
    const file = e.target.files?.[0]
    if (!file) return

    setUploading(true)

    const ext = file.name.split('.').pop()
    const filename = `${folder}/${crypto.randomUUID()}.${ext}`

    const { error } = await supabase.storage
      .from('images')
      .upload(filename, file, { upsert: true })

    if (error) {
      alert('Upload failed: ' + error.message)
      setUploading(false)
      return
    }

    const { data } = supabase.storage
      .from('images')
      .getPublicUrl(filename)

    onUpload(data.publicUrl)
    setUploading(false)
  }

  return (
    <div style={styles.container}>
      {url
        ? <img src={url} alt="Event" style={styles.preview} />
        : <div style={styles.placeholder}>No image</div>
      }
      <label style={styles.uploadLabel}>
        {uploading ? 'Uploading…' : url ? 'Change image' : 'Add image'}
        <input
          type="file"
          accept="image/*"
          onChange={handleFileChange}
          style={{ display: 'none' }}
          disabled={uploading}
        />
      </label>
      {url && (
        <button type="button" onClick={() => onUpload(null)} style={styles.removeButton}>
          Remove image
        </button>
      )}
    </div>
  )
}

const styles = {
  container: {
    display: 'flex',
    flexDirection: 'column',
    gap: '0.5rem',
  },
  preview: {
    width: '100%',
    maxHeight: '200px',
    objectFit: 'cover',
    borderRadius: '8px',
    border: '2px solid var(--grey-light)',
  },
  placeholder: {
    width: '100%',
    height: '120px',
    background: 'var(--grey-light)',
    borderRadius: '8px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    color: 'var(--grey-mid)',
    fontSize: '0.9rem',
  },
  uploadLabel: {
    display: 'inline-block',
    background: 'var(--plum)',
    color: 'var(--white)',
    padding: '0.6rem 1.2rem',
    borderRadius: '6px',
    fontWeight: '700',
    fontSize: '0.875rem',
    cursor: 'pointer',
    textAlign: 'center',
  },
  removeButton: {
    background: 'none',
    border: 'none',
    color: '#c0392b',
    fontSize: '0.875rem',
    cursor: 'pointer',
    textAlign: 'left',
    padding: 0,
  },
}