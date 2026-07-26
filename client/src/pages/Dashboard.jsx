import { Link } from 'react-router-dom'
import { useSelector } from 'react-redux'
import { useGetMeQuery } from '../features/users/usersApi'
import { useGetRecommendationsQuery } from '../features/skills/skillsApi'
import { useGetMySessionsQuery } from '../features/sessions/sessionsApi'
import TeacherCard from '../components/TeacherCard'
import SessionCard from '../components/SessionCard'
import { LoadingSpinner, BadgeChip, Avatar, EmptyState } from '../components/ui'
import { Plus, BookOpen, Star, Flame } from 'lucide-react'

function StatCard({ label, value, icon: Icon, color }) {
  return (
    <div className="card flex items-center gap-4">
      <div className={`h-12 w-12 rounded-xl flex items-center justify-center ${color}`}>
        <Icon className="h-6 w-6 text-white" />
      </div>
      <div>
        <p className="text-2xl font-bold text-gray-900">{value}</p>
        <p className="text-sm text-gray-500">{label}</p>
      </div>
    </div>
  )
}

export default function Dashboard() {
  const { user: authUser } = useSelector(s => s.auth)
  const { data: user }  = useGetMeQuery()
  const { data: recs,   isLoading: recsLoading }  = useGetRecommendationsQuery()
  const { data: sessions, isLoading: sessLoading } = useGetMySessionsQuery({ status: 'accepted' })

  const completedCount = user?.totalSessionsTaught || 0
  const avgRating      = user?.reviewsReceived?.length
    ? (user.reviewsReceived.reduce((a,r) => a + r.overall_rating, 0) / user.reviewsReceived.length).toFixed(1)
    : '—'
  const streak = user?.streak?.current_streak || 0

  return (
    <div className="max-w-6xl mx-auto px-4 py-8">
      {/* Welcome */}
      <div className="flex items-start justify-between mb-8 flex-wrap gap-4">
        <div className="flex items-center gap-4">
          <Avatar src={user?.avatar_url} name={user?.name} size="lg" />
          <div>
            <h1 className="text-2xl font-bold text-gray-900">
              Hey, {authUser?.name?.split(' ')[0]} 👋
            </h1>
            <p className="text-gray-500">Year {user?.year} · {user?.branch}</p>
            {user?.badges?.length > 0 && (
              <div className="flex flex-wrap gap-1 mt-2">
                {user.badges.slice(0, 3).map(b => <BadgeChip key={b.id} badge={b} />)}
              </div>
            )}
          </div>
        </div>
        <div className="flex gap-2">
          <Link to="/discover"     className="btn-secondary text-sm">Browse teachers</Link>
          <Link to="/profile/edit" className="btn-primary  text-sm">
            <Plus className="h-4 w-4" /> Add skills
          </Link>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-3 gap-4 mb-10">
        <StatCard label="Sessions taught"    value={completedCount} icon={BookOpen} color="bg-blue-500"   />
        <StatCard label="Average rating"     value={avgRating}      icon={Star}     color="bg-yellow-400" />
        <StatCard label="Teaching streak"    value={`${streak}w`}   icon={Flame}    color="bg-orange-500" />
      </div>

      {/* Upcoming sessions */}
      <section className="mb-10">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-semibold text-gray-900">Upcoming Sessions</h2>
          <Link to="/sessions" className="text-sm text-blue-600 hover:underline">View all</Link>
        </div>
        {sessLoading ? <LoadingSpinner /> : sessions?.length > 0 ? (
          <div className="grid sm:grid-cols-2 gap-3">
            {sessions.slice(0, 4).map(s => (
              <SessionCard key={s.id} session={s} currentUserId={authUser?.id} />
            ))}
          </div>
        ) : (
          <EmptyState icon="📅" title="No upcoming sessions"
            description="Request a session with a teacher to get started."
            action={<Link to="/discover" className="btn-primary">Find a teacher</Link>} />
        )}
      </section>

      {/* Pending requests (as teacher) */}
      <PendingRequests userId={authUser?.id} />

      {/* Recommendations */}
      <section>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-semibold text-gray-900">Recommended for you</h2>
          <Link to="/discover" className="text-sm text-blue-600 hover:underline">See all</Link>
        </div>
        {recsLoading ? <LoadingSpinner /> : recs?.length > 0 ? (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {recs.map(r => <TeacherCard key={r.id} listing={r} matchScore={r.matchScore} />)}
          </div>
        ) : (
          <EmptyState icon="🎯" title="No recommendations yet"
            description="Add learn listings to get personalised teacher matches."
            action={<Link to="/profile/edit" className="btn-primary">Add what you want to learn</Link>} />
        )}
      </section>
    </div>
  )
}

function PendingRequests({ userId }) {
  const { data: pending } = useGetMySessionsQuery({ role: 'teacher', status: 'pending' })
  if (!pending?.length) return null
  return (
    <section className="mb-10">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-lg font-semibold text-gray-900">
          Pending Requests
          <span className="ml-2 bg-red-500 text-white text-xs rounded-full px-2 py-0.5">{pending.length}</span>
        </h2>
        <Link to="/sessions?role=teacher" className="text-sm text-blue-600 hover:underline">Manage</Link>
      </div>
      <div className="grid sm:grid-cols-2 gap-3">
        {pending.slice(0, 4).map(s => <SessionCard key={s.id} session={s} currentUserId={userId} />)}
      </div>
    </section>
  )
}
