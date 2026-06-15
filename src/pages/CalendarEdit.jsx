import { useParams } from 'react-router-dom'
import EventForm from '../components/EventForm'
export default function CalendarEdit() {
  const { id } = useParams()
  return <EventForm eventId={id} />
}