import { useState, useRef } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useSelector, useDispatch } from 'react-redux'
import toast from 'react-hot-toast'
import { useGetLeaderboardQuery } from '../features/leaderboard/leaderboardApi'
import { useGetMeQuery, useUpdateProfileMutation } from '../features/users/usersApi'
import { useCreateTeachListingMutation, useDeleteTeachListingMutation,
         useCreateLearnListingMutation, useDeleteLearnListingMutation } from '../features/skills/skillsApi'
import { updateUser } from '../features/auth/authSlice'
import { Avatar, BadgeChip, LoadingSpinner, StarRating } from '../components/ui'
import { Trophy, Star, Trash2, Plus, Camera } from 'lucide-react'

const POPULAR = ['DSA','DBMS','OS','Computer Networks','System Design',
                 'Python','React','Machine Learning','UI/UX','Math','OOPS','Java']

// ── LEADERBOARD ───────────────────────────────────────────────────────────────
export function Leaderboard() {
  const [subject, setSubject] = useState('')
  const { data: leaders = [], isLoading } = useGetLeaderboardQuery(subject ? { subject } : {})

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      <div className="flex items-center gap-3 mb-2">
        <Trophy className="h-7 w-7 text-yellow-500" />
        <h1 className="text-2xl font-bold text-gray-900">Monthly Leaderboard</h1>
      </div>
      <p className="text-gray-500 mb-6">Top teachers ranked by rating × sessions completed.</p>

      {/* Subject filter */}
      <div className="flex flex-wrap gap-2 mb-8">
        <button onClick={() => setSubject('')}
          className={`px-3 py-1 rounded-full text-sm font-medium transition-colors
            ${!subject ? 'bg-blue-600 text-white' : 'bg-white text-gray-600 border border-gray-200 hover:border-blue-300'}`}>
          All subjects
        </button>
        {POPULAR.slice(0,8).map(s => (
          <button key={s} onClick={() => setSubject(subject === s ? '' : s)}
            className={`px-3 py-1 rounded-full text-sm font-medium transition-colors
              ${subject === s ? 'bg-blue-600 text-white' : 'bg-white text-gray-600 border border-gray-200 hover:border-blue-300'}`}>
            {s}
          </button>
        ))}
      </div>

      {isLoading ? <div className="py-16"><LoadingSpinner size="lg" /></div> : leaders.length === 0 ? (
        <p className="text-center py-16 text-gray-400">No data yet. Complete sessions to appear here!</p>
      ) : (
        <div className="space-y-3">
          {leaders.map((t, i) => (
            <Link key={t.id} to={`/profile/${t.id}`}
              className="card hover:shadow-md transition-shadow flex items-center gap-4">
              {/* Rank */}
              <div className={`h-10 w-10 rounded-xl flex items-center justify-center font-bold text-lg shrink-0
                ${i === 0 ? 'bg-yellow-400 text-white' : i === 1 ? 'bg-gray-300 text-white' : i === 2 ? 'bg-amber-600 text-white' : 'bg-gray-100 text-gray-500'}`}>
                {i + 1}
              </div>

              {/* User info */}
              <Avatar src={t.avatar_url} name={t.name} size="md" />
              <div className="flex-1 min-w-0">
                <p className="font-semibold text-gray-900 truncate">{t.name}</p>
                <p className="text-xs text-gray-500">Year {t.year} · {t.branch}</p>
                <div className="flex flex-wrap gap-1 mt-1">
                  {t.badges?.slice(0,2).map(b => <BadgeChip key={b.id} badge={b} />)}
                </div>
              </div>

              {/* Stats */}
              <div className="text-right shrink-0 space-y-1">
                <div className="flex items-center justify-end gap-1 text-sm">
                  <Star className="h-4 w-4 text-yellow-400 fill-yellow-400" />
                  <span className="font-bold">{t.avgRating > 0 ? t.avgRating : '—'}</span>
                  <span className="text-gray-400 text-xs">({t.reviewCount})</span>
                </div>
                <p className="text-xs text-gray-500">{t.sessionCount} sessions</p>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  )
}

// ── EDIT PROFILE ──────────────────────────────────────────────────────────────
const BRANCHES = ['CSE','ISE','ECE','EEE','ME','Civil','AI & ML','Data Science','AIML']
const PROFICIENCIES = ['Beginner','Intermediate','Advanced','Expert']
const URGENCIES     = ['low','medium','high']

export function EditProfile() {
  const dispatch  = useDispatch()
  const navigate  = useNavigate()
  const { user: me } = useSelector(s => s.auth)
  const { data: profile } = useGetMeQuery()
  const [updateProfile, { isLoading: saving }] = useUpdateProfileMutation()
  const [createTeach] = useCreateTeachListingMutation()
  const [deleteTeach] = useDeleteTeachListingMutation()
  const [createLearn] = useCreateLearnListingMutation()
  const [deleteLearn] = useDeleteLearnListingMutation()

  const [form, setForm] = useState({ name: me?.name || '', bio: me?.bio || '', year: me?.year || '', branch: me?.branch || '' })
  const [newTeach, setNewTeach] = useState({ subject: '', proficiency: 'Intermediate', description: '' })
  const [newLearn, setNewLearn] = useState({ subject: '', urgency: 'medium' })
  const fileInputRef = useRef(null)

  const [previewImage, setPreviewImage] = useState(
    me?.avatar_url || profile?.avatar_url || ''
)
  const [avatarUrl, setAvatarUrl] = useState(
    me?.avatar_url || profile?.avatar_url || ''
)
  const [uploadingImage, setUploadingImage] = useState(false)  


  const handleImageChange = async (e) => {
    const file = e.target.files?.[0]
    if (!file) return

    // Preview immediately
    setPreviewImage(URL.createObjectURL(file))

    try {
        setUploadingImage(true)

        const formData = new FormData()
        formData.append("file", file)
        formData.append("upload_preset", "skillswap-profile-picture")

        const response = await fetch(
            "https://api.cloudinary.com/v1_1/dv13a4iqf/image/upload",
            {
                method: "POST",
                body: formData,
            }
        )

        const data = await response.json()
        console.log("Cloudinary Response:", data)

        if (!response.ok) {
            throw new Error(data.error?.message || "Upload failed")
        }

        setPreviewImage(data.secure_url)
        setAvatarUrl(data.secure_url)


        toast.success("Image uploaded successfully!")
    } catch (err) {
        console.error("Cloudinary Error:", err)
        toast.error(err.message || "Failed to upload image")
    } finally {
        setUploadingImage(false)
    }
}

  const set = k => e => setForm(f => ({ ...f, [k]: e.target.value }))

  const saveProfile = async () => {
    try {
      const updated = await updateProfile({
    id: me.id,
    ...form,
    avatarUrl,
    year: parseInt(form.year)
}).unwrap()
      dispatch(updateUser(updated))
      toast.success('Profile updated!')
    } catch (e) { toast.error(e?.data?.error || 'Failed.') }
  }

  const addTeach = async () => {
    if (!newTeach.subject) return toast.error('Subject required.')
    try {
      await createTeach(newTeach).unwrap()
      toast.success('Teach listing added!')
      setNewTeach({ subject: '', proficiency: 'Intermediate', description: '' })
    } catch (e) { toast.error(e?.data?.error || 'Failed.') }
  }

  const addLearn = async () => {
    if (!newLearn.subject) return toast.error('Subject required.')
    try {
      await createLearn(newLearn).unwrap()
      toast.success('Learn listing added!')
      setNewLearn({ subject: '', urgency: 'medium' })
    } catch (e) { toast.error(e?.data?.error || 'Failed.') }
  }

  return (
    <div className="max-w-2xl mx-auto px-4 py-8">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Edit Profile</h1>
        <Link to={`/profile/${me?.id}`} className="btn-secondary text-sm">View profile</Link>
      </div>

      {/* Basic info */}
      <div className="card mb-6">
        <h2 className="font-semibold text-gray-800 mb-4">Basic Information</h2>
        <div className="flex flex-col items-center mb-6">
        <div

        className="relative cursor-pointer"
        onClick={() => fileInputRef.current?.click()}
    >
        <Avatar
            src={previewImage}
            name={form.name}
            size="xl"
        />

        <div className="absolute bottom-0 right-0 bg-blue-600 text-white rounded-full p-2 shadow-md">
            <Camera className="h-4 w-4" />
        </div>
    </div>

    <input
        type="file"
        accept="image/*"
        ref={fileInputRef}
        className="hidden"
        onChange={handleImageChange}
    />

    {uploadingImage ? (
    <p className="text-sm text-blue-600 mt-3">
        Uploading image...
    </p>
) : (
    <p className="text-sm text-gray-500 mt-3">
        Click the avatar to choose a profile picture
    </p>
)}
</div>
        <div className="space-y-4">
          <div>
            <label className="label">Full Name</label>
            <input className="input" value={form.name} onChange={set('name')} />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="label">Year</label>
              <select className="input" value={form.year} onChange={set('year')}>
                {[1,2,3,4].map(y => <option key={y} value={y}>{y}</option>)}
              </select>
            </div>
            <div>
              <label className="label">Branch</label>
              <select className="input" value={form.branch} onChange={set('branch')}>
                {BRANCHES.map(b => <option key={b} value={b}>{b}</option>)}
              </select>
            </div>
          </div>
          <div>
            <label className="label">Bio (optional)</label>
            <textarea className="input resize-none h-20" maxLength={200}
              placeholder="Tell others about yourself..."
              value={form.bio} onChange={set('bio')} />
          </div>
          <button onClick={saveProfile} disabled={saving} className="btn-primary">
            {saving ? 'Saving...' : 'Save Profile'}
          </button>
        </div>
      </div>

      {/* Teach listings */}
      <div className="card mb-6">
        <h2 className="font-semibold text-gray-800 mb-4">What I Can Teach</h2>
        {profile?.teachListings?.map(l => (
          <div key={l.id} className="flex items-center justify-between py-2 border-b border-gray-50 last:border-0">
            <div>
              <span className="font-medium text-sm text-gray-800">{l.subject}</span>
              <span className="text-xs text-gray-400 ml-2">{l.proficiency}</span>
            </div>
            <button onClick={() => deleteTeach(l.id).then(() => toast.success('Removed.'))}
              className="p-1.5 text-red-400 hover:text-red-600 hover:bg-red-50 rounded-lg">
              <Trash2 className="h-4 w-4" />
            </button>
          </div>
        ))}
        <div className="flex gap-2 mt-4 flex-wrap">
          <select className="input flex-1 min-w-0 text-sm" value={newTeach.subject}
            onChange={e => setNewTeach(n => ({ ...n, subject: e.target.value }))}>
            <option value="">Select subject</option>
            {POPULAR.map(s => <option key={s} value={s}>{s}</option>)}
          </select>
          <select className="input w-auto text-sm" value={newTeach.proficiency}
            onChange={e => setNewTeach(n => ({ ...n, proficiency: e.target.value }))}>
            {PROFICIENCIES.map(p => <option key={p} value={p}>{p}</option>)}
          </select>
          <button onClick={addTeach} className="btn-primary text-sm gap-1">
            <Plus className="h-4 w-4" /> Add
          </button>
        </div>
      </div>

      {/* Learn listings */}
      <div className="card">
        <h2 className="font-semibold text-gray-800 mb-4">What I Want to Learn</h2>
        {profile?.learnListings?.map(l => (
          <div key={l.id} className="flex items-center justify-between py-2 border-b border-gray-50 last:border-0">
            <div>
              <span className="font-medium text-sm text-gray-800">{l.subject}</span>
              <span className={`text-xs ml-2 px-2 py-0.5 rounded-full
                ${l.urgency === 'high' ? 'bg-red-100 text-red-700' : l.urgency === 'medium' ? 'bg-yellow-100 text-yellow-700' : 'bg-green-100 text-green-700'}`}>
                {l.urgency}
              </span>
            </div>
            <button onClick={() => deleteLearn(l.id).then(() => toast.success('Removed.'))}
              className="p-1.5 text-red-400 hover:text-red-600 hover:bg-red-50 rounded-lg">
              <Trash2 className="h-4 w-4" />
            </button>
          </div>
        ))}
        <div className="flex gap-2 mt-4 flex-wrap">
          <select className="input flex-1 min-w-0 text-sm" value={newLearn.subject}
            onChange={e => setNewLearn(n => ({ ...n, subject: e.target.value }))}>
            <option value="">Select subject</option>
            {POPULAR.map(s => <option key={s} value={s}>{s}</option>)}
          </select>
          <select className="input w-auto text-sm" value={newLearn.urgency}
            onChange={e => setNewLearn(n => ({ ...n, urgency: e.target.value }))}>
            {URGENCIES.map(u => <option key={u} value={u}>{u}</option>)}
          </select>
          <button onClick={addLearn} className="btn-primary text-sm gap-1">
            <Plus className="h-4 w-4" /> Add
          </button>
        </div>
      </div>
    </div>
  )
}
