import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { supabase } from '../supabaseClient'

export default function useProfile() {
  const [profile, setProfile] = useState(null)
  const navigate = useNavigate()

  useEffect(() => {
  async function fetch() {
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) { navigate('/'); return }
    const { data, error } = await supabase
      .from('profiles')
      .select('id, name, avatar_url, permissions')
      .eq('id', user.id)
      .single()
    setProfile(data)
  }
    fetch()
  }, [])

  return profile
}