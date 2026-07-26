import { Link, useNavigate, useLocation } from 'react-router-dom'
import { useDispatch, useSelector } from 'react-redux'
import { useState } from 'react'
import { logout } from '../features/auth/authSlice'
import { useGetNotificationsQuery, useMarkAllReadMutation } from '../features/notifications/notificationsApi'
import { Avatar } from './ui'
import { Bell, LogOut, User, Search, Trophy, BookOpen, LayoutDashboard } from 'lucide-react'

function NotificationPanel({ onClose }) {
  const { data } = useGetNotificationsQuery()
  const [markAll] = useMarkAllReadMutation()
  const notifications = data?.notifications || []

  return (
    <div className="absolute right-0 top-12 w-80 bg-white rounded-xl shadow-xl border border-gray-100 z-50 overflow-hidden">
      <div className="flex items-center justify-between px-4 py-3 border-b border-gray-100">
        <span className="font-semibold text-sm">Notifications</span>
        <button onClick={() => markAll()} className="text-xs text-blue-600 hover:underline">Mark all read</button>
      </div>
      <div className="max-h-80 overflow-y-auto divide-y divide-gray-50">
        {notifications.length === 0 ? (
          <p className="text-center py-8 text-gray-400 text-sm">No notifications yet</p>
        ) : (
          notifications.map((n) => (
            <div key={n.id} className={`px-4 py-3 text-sm ${n.is_read ? 'bg-white text-gray-600' : 'bg-blue-50 text-gray-800 font-medium'}`}>
              <p>{n.message}</p>
              <p className="text-xs text-gray-400 mt-0.5">{new Date(n.created_at).toLocaleDateString()}</p>
            </div>
          ))
        )}
      </div>
    </div>
  )
}

export default function Navbar() {
  const { user, isAuthenticated } = useSelector((s) => s.auth)
  const dispatch    = useDispatch()
  const navigate    = useNavigate()
  const location    = useLocation()
  const [showNotif, setShowNotif] = useState(false)
  const { data: notifData } = useGetNotificationsQuery(undefined, { skip: !isAuthenticated })
  const unread = notifData?.unreadCount || 0

  const navLinks = [
    { to: '/dashboard',  icon: LayoutDashboard, label: 'Dashboard' },
    { to: '/discover',   icon: Search,           label: 'Discover'  },
    { to: '/sessions',   icon: BookOpen,         label: 'Sessions'  },
    { to: '/leaderboard',icon: Trophy,           label: 'Rankings'  },
  ]

  return (
    <nav className="sticky top-0 z-40 bg-white border-b border-gray-100 shadow-sm">
      <div className="max-w-6xl mx-auto px-4 h-14 flex items-center justify-between">
        {/* Logo */}
        <Link to="/" className="text-lg font-bold text-blue-600 tracking-tight">SkillSwap</Link>

        {isAuthenticated && (
          <>
            {/* Nav links */}
            <div className="hidden md:flex items-center gap-1">
              {navLinks.map(({ to, icon: Icon, label }) => (
                <Link key={to} to={to}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-medium transition-colors
                    ${location.pathname === to ? 'bg-blue-50 text-blue-700' : 'text-gray-600 hover:bg-gray-50'}`}>
                  <Icon className="h-4 w-4" /> {label}
                </Link>
              ))}
            </div>

            {/* Right side */}
            <div className="flex items-center gap-2 relative">
              <button onClick={() => setShowNotif(!showNotif)}
                className="relative p-2 rounded-lg hover:bg-gray-50 text-gray-500">
                <Bell className="h-5 w-5" />
                {unread > 0 && (
                  <span className="absolute -top-0.5 -right-0.5 h-4 w-4 bg-red-500 text-white text-xs rounded-full flex items-center justify-center">
                    {unread > 9 ? '9+' : unread}
                  </span>
                )}
              </button>

              <div className="relative group">
                <button className="flex items-center gap-2 px-2 py-1 rounded-lg hover:bg-gray-50">
                  <Avatar src={user?.avatar_url} name={user?.name} size="sm" />
                  <span className="hidden md:block text-sm font-medium text-gray-700 max-w-24 truncate">{user?.name}</span>
                </button>
                <div className="hidden group-hover:block absolute right-0 top-10 w-44 bg-white rounded-xl shadow-xl border border-gray-100 py-1 z-50">
                  <Link to={`/profile/${user?.id}`}
                    className="flex items-center gap-2 px-3 py-2 text-sm text-gray-700 hover:bg-gray-50">
                    <User className="h-4 w-4" /> My Profile
                  </Link>
                  <Link to="/profile/edit"
                    className="flex items-center gap-2 px-3 py-2 text-sm text-gray-700 hover:bg-gray-50">
                    <User className="h-4 w-4" /> Edit Profile
                  </Link>
                  <hr className="my-1" />
                  <button onClick={() => { dispatch(logout()); navigate('/') }}
                    className="flex items-center gap-2 px-3 py-2 text-sm text-red-600 hover:bg-red-50 w-full">
                    <LogOut className="h-4 w-4" /> Sign out
                  </button>
                </div>
              </div>

              {showNotif && <NotificationPanel onClose={() => setShowNotif(false)} />}
            </div>
          </>
        )}

        {!isAuthenticated && (
          <div className="flex gap-2">
            <Link to="/login"    className="btn-secondary text-sm px-3 py-1.5">Sign in</Link>
            <Link to="/register" className="btn-primary  text-sm px-3 py-1.5">Get started</Link>
          </div>
        )}
      </div>
    </nav>
  )
}
