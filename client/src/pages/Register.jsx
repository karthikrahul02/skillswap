import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useDispatch } from 'react-redux'
import toast from 'react-hot-toast'
import { useRegisterMutation } from '../features/auth/authApi'
import { useVerifyOtpMutation } from '../features/auth/authApi'
import { setCredentials } from '../features/auth/authSlice'

const BRANCHES = ['CSE','ISE','ECE','EEE','ME','Civil','AI & ML','Data Science','AIML']
const YEARS    = [1, 2, 3, 4]

export function Register() {
  const navigate = useNavigate()
  const [register, { isLoading }] = useRegisterMutation()
  const [form, setForm] = useState({ email: '', password: '', name: '', year: '', branch: '' })

  const set = (k) => (e) => setForm(f => ({ ...f, [k]: e.target.value }))

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!form.email || !form.password || !form.name || !form.year || !form.branch)
      return toast.error('All fields are required.')
    try {
      await register(form).unwrap()
      toast.success('Check console for your OTP!')
      navigate('/verify', { state: { email: form.email } })
    } catch (err) {
      toast.error(err?.data?.error || 'Registration failed.')
    }
  }

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <Link to="/" className="text-2xl font-bold text-blue-600">SkillSwap</Link>
          <h1 className="text-2xl font-bold text-gray-900 mt-4">Create your account</h1>
          <p className="text-gray-500 mt-1">Join the DSU skill exchange community</p>
        </div>

        <div className="card">
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="label">Full Name</label>
              <input className="input" placeholder="Rahul Kumar" value={form.name} onChange={set('name')} />
            </div>
            <div>
              <label className="label">Email Address</label>
              <input className="input" type="email" placeholder="you@dsu.edu.in" value={form.email} onChange={set('email')} />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="label">Year</label>
                <select className="input" value={form.year} onChange={set('year')}>
                  <option value="">Year</option>
                  {YEARS.map(y => <option key={y} value={y}>{y}{y===1?'st':y===2?'nd':y===3?'rd':'th'} Year</option>)}
                </select>
              </div>
              <div>
                <label className="label">Branch</label>
                <select className="input" value={form.branch} onChange={set('branch')}>
                  <option value="">Branch</option>
                  {BRANCHES.map(b => <option key={b} value={b}>{b}</option>)}
                </select>
              </div>
            </div>
            <div>
              <label className="label">Password</label>
              <input className="input" type="password" placeholder="Min 6 characters" value={form.password} onChange={set('password')} />
            </div>
            <button type="submit" disabled={isLoading} className="btn-primary w-full py-3">
              {isLoading ? 'Creating account...' : 'Create Account'}
            </button>
          </form>
          <p className="text-center text-sm text-gray-500 mt-4">
            Already have an account?{' '}
            <Link to="/login" className="text-blue-600 font-medium hover:underline">Sign in</Link>
          </p>
        </div>
      </div>
    </div>
  )
}

export function VerifyOTP() {
  const navigate  = useNavigate()
  const dispatch  = useDispatch()
  const [verifyOtp, { isLoading }] = useVerifyOtpMutation()
  const [otp, setOtp] = useState('')
  const email = new URLSearchParams(window.location.search).get('email') ||
                window.history.state?.usr?.email || ''

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!otp || otp.length !== 6) return toast.error('Enter the 6-digit OTP.')
    try {
      const result = await verifyOtp({ email, otp }).unwrap()
      dispatch(setCredentials(result))
      toast.success('Email verified! Welcome to SkillSwap.')
      navigate('/dashboard')
    } catch (err) {
      toast.error(err?.data?.error || 'Invalid OTP.')
    }
  }

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
      <div className="w-full max-w-sm">
        <div className="text-center mb-8">
          <Link to="/" className="text-2xl font-bold text-blue-600">SkillSwap</Link>
          <h1 className="text-2xl font-bold text-gray-900 mt-4">Verify your email</h1>
          <p className="text-gray-500 mt-1">
            Enter the 6-digit code sent to<br />
            <strong className="text-gray-700">{email}</strong>
          </p>
          <p className="text-xs text-blue-600 mt-2 bg-blue-50 px-3 py-1.5 rounded-lg inline-block">
            💡 In dev mode: check your terminal/console for the OTP
          </p>
        </div>

        <div className="card">
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="label">Verification Code</label>
              <input
                className="input text-center text-2xl tracking-widest font-mono"
                maxLength={6}
                placeholder="000000"
                value={otp}
                onChange={e => setOtp(e.target.value.replace(/\D/g, ''))}
              />
            </div>
            <button type="submit" disabled={isLoading || otp.length !== 6} className="btn-primary w-full py-3">
              {isLoading ? 'Verifying...' : 'Verify Email'}
            </button>
          </form>
          <p className="text-center text-sm text-gray-500 mt-4">
            Didn't get it?{' '}
            <button className="text-blue-600 font-medium hover:underline"
              onClick={() => toast('Use the OTP printed in your server terminal.')}>
              Resend code
            </button>
          </p>
        </div>
      </div>
    </div>
  )
}
