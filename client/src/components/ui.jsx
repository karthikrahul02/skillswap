// ── LoadingSpinner ────────────────────────────────────────────────────────────
export function LoadingSpinner({ size = 'md' }) {
  const s = { sm: 'h-4 w-4', md: 'h-8 w-8', lg: 'h-12 w-12' }[size]
  return (
    <div className="flex justify-center items-center">
      <div className={`${s} border-4 border-blue-100 border-t-blue-600 rounded-full animate-spin`} />
    </div>
  )
}

// ── StarRating ────────────────────────────────────────────────────────────────
export function StarRating({ value, max = 5, onChange, size = 'md' }) {
  const s = size === 'sm' ? 'text-base' : 'text-2xl'
  return (
    <div className="flex gap-0.5">
      {Array.from({ length: max }, (_, i) => (
        <button
          key={i}
          type="button"
          onClick={() => onChange?.(i + 1)}
          className={`${s} transition-transform hover:scale-110 ${onChange ? 'cursor-pointer' : 'cursor-default'}`}
        >
          <span className={i < value ? 'text-yellow-400' : 'text-gray-200'}>★</span>
        </button>
      ))}
    </div>
  )
}

// ── BadgeChip ─────────────────────────────────────────────────────────────────
const BADGE_CONFIG = {
  subject_expert: {
    bronze: { label: 'Bronze', cls: 'bg-amber-100 text-amber-800 border-amber-200' },
    silver: { label: 'Silver', cls: 'bg-gray-100  text-gray-700  border-gray-200'  },
    gold:   { label: 'Gold',   cls: 'bg-yellow-100 text-yellow-800 border-yellow-200' },
  },
  rising_star:    { one_time: { label: 'Rising Star', cls: 'bg-purple-100 text-purple-800 border-purple-200' } },
  consistent_mentor: { ongoing: { label: 'Consistent Mentor', cls: 'bg-green-100 text-green-800 border-green-200' } },
  top_of_batch:   { monthly: { label: 'Top of Batch', cls: 'bg-blue-100 text-blue-800 border-blue-200' } },
}

export function BadgeChip({ badge }) {
  const config = BADGE_CONFIG[badge.badge_type]?.[badge.tier] || BADGE_CONFIG[badge.badge_type]?.one_time
  if (!config) return null
  const icon = badge.badge_type === 'rising_star' ? '⭐' : badge.tier === 'gold' ? '🥇' : badge.tier === 'silver' ? '🥈' : badge.tier === 'bronze' ? '🥉' : '🏅'
  return (
    <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium border ${config.cls}`}>
      {icon} {badge.subject ? `${badge.subject} — ${config.label}` : config.label}
    </span>
  )
}

// ── ProtectedRoute ────────────────────────────────────────────────────────────
import { useSelector } from 'react-redux'
import { Navigate, useLocation } from 'react-router-dom'

export function ProtectedRoute({ children }) {
  const { isAuthenticated } = useSelector((s) => s.auth)
  const location = useLocation()
  if (!isAuthenticated) return <Navigate to="/login" state={{ from: location }} replace />
  return children
}

// ── EmptyState ────────────────────────────────────────────────────────────────
export function EmptyState({ icon, title, description, action }) {
  return (
    <div className="flex flex-col items-center justify-center py-16 text-center">
      <div className="text-5xl mb-4">{icon}</div>
      <h3 className="text-lg font-semibold text-gray-800 mb-2">{title}</h3>
      <p className="text-gray-500 text-sm max-w-sm mb-6">{description}</p>
      {action}
    </div>
  )
}

// ── Avatar ────────────────────────────────────────────────────────────────────
export function Avatar({ src, name = '?', size = 'md' }) {
  const s = { sm: 'h-8 w-8 text-sm', md: 'h-10 w-10 text-base', lg: 'h-16 w-16 text-2xl' }[size]
  const initials = name?.split(' ').map(w => w[0]).join('').slice(0, 2).toUpperCase() || '?'
  if (src) return <img src={src} alt={name} className={`${s} rounded-full object-cover ring-2 ring-white`} />
  return (
    <div className={`${s} rounded-full bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center text-white font-semibold ring-2 ring-white`}>
      {initials}
    </div>
  )
}

// ── StatusBadge ───────────────────────────────────────────────────────────────
const STATUS_CONFIG = {
  pending:   { cls: 'bg-yellow-100 text-yellow-800', label: 'Pending'   },
  accepted:  { cls: 'bg-blue-100   text-blue-800',   label: 'Accepted'  },
  completed: { cls: 'bg-green-100  text-green-800',  label: 'Completed' },
  declined:  { cls: 'bg-red-100    text-red-800',    label: 'Declined'  },
  cancelled: { cls: 'bg-gray-100   text-gray-600',   label: 'Cancelled' },
}

export function StatusBadge({ status }) {
  const c = STATUS_CONFIG[status] || STATUS_CONFIG.pending
  return <span className={`inline-flex px-2.5 py-0.5 rounded-full text-xs font-medium ${c.cls}`}>{c.label}</span>
}
