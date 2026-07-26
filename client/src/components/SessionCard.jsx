import { Link } from 'react-router-dom'
import { format } from 'date-fns'
import { Calendar, Clock, ExternalLink } from 'lucide-react'
import { Avatar, StatusBadge } from './ui'

export default function SessionCard({ session, currentUserId }) {
  const isTeacher = session.teacher_id === currentUserId
  const other     = isTeacher ? session.learner : session.teacher
  const label     = isTeacher ? 'Teaching' : 'Learning from'
  const date      = new Date(session.scheduled_at)

  const alreadyReviewed = session.reviews?.some(r => r.reviewer_id === currentUserId)
  const canReview = session.status === 'completed' && !alreadyReviewed

  return (
    <Link to={`/sessions/${session.id}`}
      className="card hover:shadow-md transition-shadow block">
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <Avatar src={other?.avatar_url} name={other?.name} size="sm" />
          <div className="min-w-0">
            <p className="text-xs text-gray-400 font-medium uppercase tracking-wide">{label}</p>
            <p className="font-semibold text-gray-800 truncate">{other?.name}</p>
            <p className="text-sm text-blue-600 font-medium">{session.subject}</p>
          </div>
        </div>
        <div className="flex flex-col items-end gap-1 shrink-0">
          <StatusBadge status={session.status} />
          {canReview && (
            <span className="text-xs bg-orange-100 text-orange-700 px-2 py-0.5 rounded-full font-medium">
              Review pending
            </span>
          )}
        </div>
      </div>

      <div className="flex items-center gap-4 mt-3 text-xs text-gray-500">
        <span className="flex items-center gap-1">
          <Calendar className="h-3.5 w-3.5" />
          {format(date, 'MMM d, yyyy')}
        </span>
        <span className="flex items-center gap-1">
          <Clock className="h-3.5 w-3.5" />
          {format(date, 'h:mm a')}
        </span>
        {session.meeting_link && session.status === 'accepted' && (
          <span className="flex items-center gap-1 text-blue-600">
            <ExternalLink className="h-3.5 w-3.5" /> Join
          </span>
        )}
      </div>
    </Link>
  )
}
