import { Link } from 'react-router-dom'
import { Message } from '../components/States.jsx'
import { useTitle } from '../hooks/useTitle.js'

export default function NotFound() {
  useTitle('Page not found')
  return <Message title="This page does not exist" text="The link may be old or mistyped."><Link className="btn-lime" to="/shop">Shop jerseys</Link></Message>
}
