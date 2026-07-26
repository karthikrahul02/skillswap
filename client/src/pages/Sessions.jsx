import { useState } from 'react'
import { useParams, Link } from 'react-router-dom'
import { useSelector } from 'react-redux'
import { format } from 'date-fns'
import toast from 'react-hot-toast'
import { useGetMySessionsQuery } from '../features/sessions/sessionsApi'
import { useGetSessionQuery, useAcceptSessionMutation, useDeclineSessionMutation,
         useCompleteSessionMutation, useCancelSessionMutation, useUpdateMeetingLinkMutation
} from '../features/sessions/sessionsApi'
import SessionCard from '../components/SessionCard'
import ReviewModal from '../components/ReviewModal'
import { Avatar, StatusBadge, LoadingSpinner, EmptyState, StarRating } from '../components/ui'
import { ExternalLink, Check, X, CheckCircle, Ban, Edit2 } from 'lucide-react'

// ── MY SESSIONS ───────────────────────────────────────────────────────────────
const TABS = [
  { key: '',          label: 'All'       },
  { key: 'pending',   label: 'Pending'   },
  { key: 'accepted',  label: 'Upcoming'  },
  { key: 'completed', label: 'Completed' },
]

export function MySessions() {
  const { user } = useSelector(s => s.auth)
  const [status, setStatus] = useState('')
  const [role,   setRole]   = useState('')

  const { data: sessions = [], isLoading } = useGetMySessionsQuery({
    ...(status && { status }),
    ...(role   && { role }),
  })

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      <div className="flex items-center justify-between mb-6 flex-wrap gap-3">
        <h1 className="text-2xl font-bold text-gray-900">My Sessions</h1>
        <div className="flex gap-2">
          {['all', 'teacher', 'learner'].map(r => (
            <button key={r} onClick={() => setRole(r === 'all' ? '' : r)}
              className={`px-3 py-1.5 text-sm rounded-lg font-medium transition-colors
                ${(role === r || (r === 'all' && !role)) ? 'bg-blue-600 text-white' : 'bg-white text-gray-600 border border-gray-200 hover:bg-gray-50'}`}>
              {r.charAt(0).toUpperCase() + r.slice(1)}
            </button>
          ))}
        </div>
      </div>

      {/* Status tabs */}
      <div className="flex gap-1 mb-6 bg-gray-100 p-1 rounded-lg">
        {TABS.map(t => (
          <button key={t.key} onClick={() => setStatus(t.key)}
            className={`flex-1 py-1.5 text-sm font-medium rounded-md transition-colors
              ${status === t.key ? 'bg-white text-gray-900 shadow-sm' : 'text-gray-500 hover:text-gray-700'}`}>
            {t.label}
          </button>
        ))}
      </div>

      {isLoading ? <div className="py-16"><LoadingSpinner size="lg" /></div>
        : sessions.length > 0 ? (
          <div className="space-y-3">
            {sessions.map(s => <SessionCard key={s.id} session={s} currentUserId={user?.id} />)}
          </div>
        ) : (
          <EmptyState icon="📚" title="No sessions here"
            description={status ? `No ${status} sessions found.` : 'You have no sessions yet.'}
            action={<Link to="/discover" className="btn-primary">Find a teacher</Link>} />
        )
      }
    </div>
  )
}

// ── SESSION DETAIL ────────────────────────────────────────────────────────────
export function SessionDetail() {
  const { id }       = useParams()
  const { user }     = useSelector(s => s.auth)
  const [showReview, setShowReview] = useState(false)
  const [editLink,   setEditLink]   = useState(false)
  const [linkVal,    setLinkVal]    = useState('')

  const { data: session, isLoading } = useGetSessionQuery(id)
  const [accept]   = useAcceptSessionMutation()
  const [decline]  = useDeclineSessionMutation()
  const [complete] = useCompleteSessionMutation()
  const [cancel]   = useCancelSessionMutation()
  const [updateLink] = useUpdateMeetingLinkMutation()

  if (isLoading) return <div className="flex justify-center py-20"><LoadingSpinner size="lg" /></div>
  if (!session)  return <div className="text-center py-20 text-gray-500">Session not found.</div>

  const isTeacher     = session.teacher_id === user?.id
  const other         = isTeacher ? session.learner : session.teacher
  const alreadyReviewed = session.reviews?.some(r => r.reviewer_id === user?.id)
  const canReview     = session.status === 'completed' && !alreadyReviewed

  const act = async (fn, id) => {
    try   { await fn(id).unwrap(); toast.success('Done!') }
    catch (e) { toast.error(e?.data?.error || 'Action failed.') }
  }

  const saveLink = async () => {
    try {
      await updateLink({ id, meetingLink: linkVal }).unwrap()
      toast.success('Meeting link saved.')
      setEditLink(false)
    } catch (e) { toast.error(e?.data?.error || 'Failed.') }
  }

  return (
    <div className="max-w-2xl mx-auto px-4 py-8">
      <Link to="/sessions" className="text-sm text-blue-600 hover:underline mb-4 block">← Back to sessions</Link>

      <div className="card mb-4">
        {/* Header */}
        <div className="flex items-start justify-between gap-3 mb-5">
          <div className="flex items-center gap-3">
            <Avatar src={other?.avatar_url} name={other?.name} />
            <div>
              <p className="text-xs text-gray-400 uppercase tracking-wide font-medium">
                {isTeacher ? 'Learner' : 'Teacher'}
              </p>
              <Link to={`/profile/${other?.id}`}
                className="font-semibold text-gray-900 hover:text-blue-600">{other?.name}</Link>
              <p className="text-xs text-gray-500">Year {other?.year} · {other?.branch}</p>
            </div>
          </div>
          <StatusBadge status={session.status} />
        </div>

        {/* Info grid */}
        <div className="grid grid-cols-2 gap-4 text-sm mb-5">
          {[
            ['Subject',   session.subject],
            ['Date',      session.scheduled_at && format(new Date(session.scheduled_at), 'EEEE, MMM d, yyyy')],
            ['Time',      session.scheduled_at && format(new Date(session.scheduled_at), 'h:mm a')],
            ['Duration',  `${session.duration_mins} minutes`],
          ].map(([label, val]) => (
            <div key={label}>
              <p className="text-gray-400 text-xs">{label}</p>
              <p className="font-medium text-gray-800">{val}</p>
            </div>
          ))}
        </div>

        {/* Topic notes */}
        {session.topic_notes && (
          <div className="bg-gray-50 rounded-lg p-3 mb-5">
            <p className="text-xs text-gray-400 mb-1">Topic notes</p>
            <p className="text-sm text-gray-700">{session.topic_notes}</p>
          </div>
        )}

        {/* Meeting link */}
        <div className="mb-5">
          <div className="flex items-center justify-between mb-1">
            <p className="text-xs text-gray-400">Meeting Link</p>
            {isTeacher && session.status !== 'cancelled' && session.status !== 'declined' && (
              <button onClick={() => { setEditLink(!editLink); setLinkVal(session.meeting_link || '') }}
                className="text-xs text-blue-600 hover:underline flex items-center gap-1">
                <Edit2 className="h-3 w-3" /> Edit
              </button>
            )}
          </div>
          {editLink ? (
            <div className="flex gap-2">
              <input className="input text-sm flex-1" value={linkVal} onChange={e => setLinkVal(e.target.value)}
                placeholder="https://meet.google.com/..." />
              <button onClick={saveLink} className="btn-primary text-sm px-3">Save</button>
            </div>
          ) : session.meeting_link ? (
            <a href={session.meeting_link} target="_blank" rel="noreferrer"
              className="flex items-center gap-1.5 text-blue-600 text-sm hover:underline">
              <ExternalLink className="h-4 w-4" /> Join meeting
            </a>
          ) : (
            <p className="text-sm text-gray-400">No link added yet.</p>
          )}
        </div>

        {/* Actions */}
        <div className="flex flex-wrap gap-2">
          {isTeacher && session.status === 'pending' && (
            <>
              <button onClick={() => act(accept, id)} className="btn-primary flex-1 gap-1">
                <Check className="h-4 w-4" /> Accept
              </button>
              <button onClick={() => act(decline, id)} className="btn-danger flex-1 gap-1">
                <X className="h-4 w-4" /> Decline
              </button>
            </>
          )}
          {session.status === 'accepted' && (
            <>
              <button onClick={() => act(complete, id)} className="btn-primary flex-1 gap-1">
                <CheckCircle className="h-4 w-4" /> Mark Complete
              </button>
              <button onClick={() => act(cancel, id)} className="btn-secondary flex-1 gap-1">
                <Ban className="h-4 w-4" /> Cancel
              </button>
            </>
          )}
          {session.status === 'pending' && !isTeacher && (
            <button onClick={() => act(cancel, id)} className="btn-secondary flex-1 gap-1">
              <Ban className="h-4 w-4" /> Cancel Request
            </button>
          )}
          {canReview && (
            <button onClick={() => setShowReview(true)} className="btn-primary w-full">
              ⭐ Leave a Review
            </button>
          )}
        </div>
      </div>

      {/* Existing reviews */}
      {session.reviews?.filter(r => r.is_public).map(r => (
        <div key={r.id} className="card mt-4">
          <div className="flex items-center gap-2 mb-2">
            <StarRating value={r.overall_rating} size="sm" />
            <span className="text-xs text-gray-400">Overall rating</span>
          </div>
          {r.comment && <p className="text-sm text-gray-600">{r.comment}</p>}
        </div>
      ))}

      {showReview && (
        <ReviewModal session={session} currentUserId={user?.id} onClose={() => setShowReview(false)} />
      )}
    </div>
  )
}
