import { Link } from 'react-router-dom'
import { Star, BookOpen, Users } from 'lucide-react'
import { Avatar, BadgeChip } from './ui'

const PROFICIENCY_COLOR = {
  Beginner:     'bg-green-100 text-green-700',
  Intermediate: 'bg-blue-100 text-blue-700',
  Advanced:     'bg-purple-100 text-purple-700',
  Expert:       'bg-red-100 text-red-700',
}

export default function TeacherCard({ listing, matchScore }) {
  const { user, subject, proficiency, description, availability } = listing
  const avail = (() => { try { return JSON.parse(availability || '[]') } catch { return [] } })()
  const topBadges = (user.badges || []).slice(0, 2)

  return (
    <div className="card hover:shadow-md transition-shadow flex flex-col gap-3">
      {/* Header */}
      <div className="flex items-start gap-3">
        <Link to={`/profile/${user.id}`}>
          <Avatar src={user.avatar_url} name={user.name} size="md" />
        </Link>
        <div className="flex-1 min-w-0">
          <Link to={`/profile/${user.id}`}
            className="font-semibold text-gray-900 hover:text-blue-600 truncate block">
            {user.name}
          </Link>
          <p className="text-xs text-gray-500">
            Year {user.year} · {user.branch}
          </p>
        </div>
        {matchScore && (
          <span className="text-xs bg-blue-50 text-blue-700 font-medium px-2 py-0.5 rounded-full">
            {matchScore}% match
          </span>
        )}
      </div>

      {/* Subject & proficiency */}
      <div className="flex items-center gap-2 flex-wrap">
        <span className="font-semibold text-gray-800">{subject}</span>
        <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${PROFICIENCY_COLOR[proficiency] || 'bg-gray-100 text-gray-600'}`}>
          {proficiency}
        </span>
      </div>

      {/* Description */}
      {description && (
        <p className="text-sm text-gray-600 line-clamp-2">{description}</p>
      )}

      {/* Stats row */}
      <div className="flex items-center gap-4 text-sm text-gray-500">
        <span className="flex items-center gap-1">
          <Star className="h-3.5 w-3.5 text-yellow-400 fill-yellow-400" />
          {user.avgRating > 0 ? user.avgRating.toFixed(1) : 'New'}
          {user.reviewCount > 0 && <span className="text-gray-400">({user.reviewCount})</span>}
        </span>
        <span className="flex items-center gap-1">
          <BookOpen className="h-3.5 w-3.5" />
          {user.sessionsTaught || 0} sessions
        </span>
        {avail.length > 0 && (
          <span className="flex items-center gap-1">
            <Users className="h-3.5 w-3.5" />
            {avail.length} slots
          </span>
        )}
      </div>

      {/* Badges */}
      {topBadges.length > 0 && (
        <div className="flex flex-wrap gap-1">
          {topBadges.map((b) => <BadgeChip key={b.id} badge={b} />)}
        </div>
      )}

      {/* Actions */}
      <div className="flex gap-2 pt-1 mt-auto">
        <Link to={`/profile/${user.id}`} className="btn-secondary flex-1 text-sm py-2">
          View Profile
        </Link>
        <Link to={`/profile/${user.id}?request=true`} className="btn-primary flex-1 text-sm py-2">
          Book Session
        </Link>
      </div>
    </div>
  )
}
