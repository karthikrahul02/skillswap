import { useState } from 'react'
import { useParams, useSearchParams, useNavigate } from 'react-router-dom'
import { useSelector } from 'react-redux'
import { format } from 'date-fns'
import toast from 'react-hot-toast'
import { useGetProfileQuery } from '../features/users/usersApi'
import { useRequestSessionMutation } from '../features/sessions/sessionsApi'
import { Avatar, BadgeChip, StarRating, LoadingSpinner } from '../components/ui'
import { Star, BookOpen, Flame, Calendar } from 'lucide-react'

function RequestModal({ teacher, onClose }) {
  const navigate = useNavigate()
  const listings = teacher.teachListings || []
  const [form, setForm]   = useState({ subject: listings[0]?.subject || '', scheduledAt: '', topicNotes: '', meetingLink: '' })
  const [request, { isLoading }] = useRequestSessionMutation()

  const set = k => e => setForm(f => ({ ...f, [k]: e.target.value }))

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!form.subject || !form.scheduledAt) return toast.error('Subject and time are required.')
    try {
      await request({ teacherId: teacher.id, ...form }).unwrap()
      toast.success('Session requested!')
      onClose()
      navigate('/sessions')
    } catch (err) {
      toast.error(err?.data?.error || 'Request failed.')
    }
  }

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl w-full max-w-md shadow-2xl">
        <div className="px-6 pt-5 pb-4 border-b border-gray-100">
          <h2 className="text-lg font-semibold">Request a Session</h2>
          <p className="text-sm text-gray-500">with {teacher.name}</p>
        </div>
        <form onSubmit={handleSubmit} className="px-6 py-5 space-y-4">
          <div>
            <label className="label">Subject</label>
            <select className="input" value={form.subject} onChange={set('subject')}>
              {listings.map(l => <option key={l.id} value={l.subject}>{l.subject}</option>)}
            </select>
          </div>
          <div>
            <label className="label">Proposed Date & Time</label>
            <input className="input" type="datetime-local" value={form.scheduledAt} onChange={set('scheduledAt')}
              min={new Date().toISOString().slice(0,16)} />
          </div>
          <div>
            <label className="label">Topic / What you need help with</label>
            <textarea className="input resize-none h-20" maxLength={300}
              placeholder="e.g. I'm stuck on dynamic programming — specifically memoization vs tabulation..."
              value={form.topicNotes} onChange={set('topicNotes')} />
          </div>
          <div>
            <label className="label">Meeting Link (optional — can add later)</label>
            <input className="input" placeholder="https://meet.google.com/..." value={form.meetingLink} onChange={set('meetingLink')} />
          </div>
          <div className="flex gap-3 pt-2">
            <button type="button" onClick={onClose} className="btn-secondary flex-1">Cancel</button>
            <button type="submit" disabled={isLoading} className="btn-primary flex-1">
              {isLoading ? 'Sending...' : 'Send Request'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

export default function TeacherProfile() {
  const { id } = useParams()
  const [searchParams] = useSearchParams()
  const { user: me }   = useSelector(s => s.auth)
  const [showRequest, setShowRequest] = useState(searchParams.get('request') === 'true')

  const { data: profile, isLoading } = useGetProfileQuery(id)

  if (isLoading) return <div className="flex justify-center py-20"><LoadingSpinner size="lg" /></div>
  if (!profile)  return <div className="text-center py-20 text-gray-500">User not found.</div>

  const isOwnProfile = me?.id === id
  const avgRating    = profile.avgRating
  const reviews      = profile.reviewsReceived || []
  const badges       = profile.badges || []

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      {/* Profile header */}
      <div className="card mb-6">
        <div className="flex flex-col sm:flex-row gap-6 items-start">
          <Avatar src={profile.avatar_url} name={profile.name} size="lg" />
          <div className="flex-1">
            <div className="flex items-start justify-between flex-wrap gap-3">
              <div>
                <h1 className="text-2xl font-bold text-gray-900">{profile.name}</h1>
                <p className="text-gray-500">Year {profile.year} · {profile.branch}</p>
              </div>
              {!isOwnProfile && profile.teachListings?.length > 0 && (
                <button onClick={() => setShowRequest(true)} className="btn-primary">
                  Book a Session
                </button>
              )}
            </div>

            {profile.bio && <p className="text-gray-600 mt-3 text-sm">{profile.bio}</p>}

            {/* Stats */}
            <div className="flex flex-wrap gap-6 mt-4 text-sm">
              <span className="flex items-center gap-1.5 text-gray-600">
                <Star className="h-4 w-4 text-yellow-400 fill-yellow-400" />
                <strong>{avgRating || 'No ratings yet'}</strong>
                {reviews.length > 0 && <span className="text-gray-400">({reviews.length} reviews)</span>}
              </span>
              <span className="flex items-center gap-1.5 text-gray-600">
                <BookOpen className="h-4 w-4 text-blue-500" />
                <strong>{profile.totalSessionsTaught}</strong> sessions taught
              </span>
              {profile.streak?.current_streak > 0 && (
                <span className="flex items-center gap-1.5 text-orange-600">
                  <Flame className="h-4 w-4" />
                  <strong>{profile.streak.current_streak}-week</strong> streak
                </span>
              )}
            </div>
          </div>
        </div>

        {/* Badges */}
        {badges.length > 0 && (
          <div className="mt-5 pt-5 border-t border-gray-100">
            <h3 className="text-sm font-semibold text-gray-700 mb-2">Badges</h3>
            <div className="flex flex-wrap gap-2">
              {badges.map(b => <BadgeChip key={b.id} badge={b} />)}
            </div>
          </div>
        )}
      </div>

      <div className="grid md:grid-cols-3 gap-6">
        {/* Teaching skills */}
        <div className="md:col-span-1 space-y-4">
          <div className="card">
            <h2 className="font-semibold text-gray-800 mb-3">Can Teach</h2>
            {profile.teachListings?.length > 0 ? (
              <div className="space-y-2">
                {profile.teachListings.map(l => (
                  <div key={l.id} className="flex items-center justify-between">
                    <span className="text-sm font-medium text-gray-700">{l.subject}</span>
                    <span className="text-xs bg-blue-50 text-blue-700 px-2 py-0.5 rounded-full">{l.proficiency}</span>
                  </div>
                ))}
              </div>
            ) : <p className="text-sm text-gray-400">No teach listings yet.</p>}
          </div>

          <div className="card">
            <h2 className="font-semibold text-gray-800 mb-3">Wants to Learn</h2>
            {profile.learnListings?.length > 0 ? (
              <div className="flex flex-wrap gap-1.5">
                {profile.learnListings.map(l => (
                  <span key={l.id} className="text-xs bg-gray-100 text-gray-600 px-2.5 py-1 rounded-full">
                    {l.subject}
                  </span>
                ))}
              </div>
            ) : <p className="text-sm text-gray-400">No learn listings yet.</p>}
          </div>
        </div>

        {/* Reviews */}
        <div className="md:col-span-2">
          <h2 className="font-semibold text-gray-800 mb-3">Reviews ({reviews.length})</h2>
          {reviews.length === 0 ? (
            <div className="card text-center py-8 text-gray-400">
              No reviews yet.
            </div>
          ) : (
            <div className="space-y-3">
              {reviews.map(r => (
                <div key={r.id} className="card">
                  <div className="flex items-start gap-3">
                    <Avatar src={r.reviewer_avatar} name={r.reviewer_name} size="sm" />
                    <div className="flex-1">
                      <div className="flex items-center justify-between flex-wrap gap-2">
                        <span className="font-medium text-sm text-gray-800">{r.reviewer_name}</span>
                        <div className="flex items-center gap-1">
                          <StarRating value={r.overall_rating} size="sm" />
                          <span className="text-xs text-gray-400">
                            {r.session_subject} · {r.scheduled_at && format(new Date(r.scheduled_at), 'MMM d')}
                          </span>
                        </div>
                      </div>
                      {r.comment && <p className="text-sm text-gray-600 mt-1">{r.comment}</p>}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {showRequest && <RequestModal teacher={profile} onClose={() => setShowRequest(false)} />}
    </div>
  )
}
