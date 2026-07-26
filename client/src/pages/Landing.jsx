import { Link } from 'react-router-dom'
import { ArrowRight, Star, Users, BookOpen, Trophy } from 'lucide-react'

const FEATURES = [
  { icon: '🎯', title: 'Skill-matched Pairing', desc: 'Get matched with peers who teach exactly what you need — based on subject, schedule, and year.' },
  { icon: '⭐', title: 'Verified Reputation',   desc: 'Every teacher earns a public rating after each session. Know who teaches well before you book.' },
  { icon: '🏅', title: 'Earn Badges',            desc: 'Build a visible track record. Bronze, Silver, Gold badges for consistent, high-quality teaching.' },
  { icon: '🔄', title: 'Pure Exchange',           desc: 'No money. No strings. You teach what you know, you learn what you need. Balanced community.' },
]

const STATS = [
  { value: '500+', label: 'Students', icon: Users },
  { value: '1,200+', label: 'Sessions', icon: BookOpen },
  { value: '4.6', label: 'Avg Rating', icon: Star },
  { value: '40+', label: 'Subjects', icon: Trophy },
]

export default function Landing() {
  return (
    <div className="min-h-screen">
      {/* Hero */}
      <section className="bg-gradient-to-br from-blue-600 via-blue-700 to-indigo-800 text-white">
        <div className="max-w-5xl mx-auto px-4 py-20 text-center">
          <div className="inline-flex items-center gap-2 bg-white/15 backdrop-blur-sm px-4 py-1.5 rounded-full text-sm mb-6">
            <span className="h-2 w-2 rounded-full bg-green-400 animate-pulse" />
            Exclusively for Dayananda Sagar University
          </div>
          <h1 className="text-4xl md:text-6xl font-bold leading-tight mb-6">
            Learn from the peer<br />
            <span className="text-blue-200">two rows behind you.</span>
          </h1>
          <p className="text-blue-100 text-lg md:text-xl max-w-2xl mx-auto mb-10">
            SkillSwap connects DSU students who want to learn with students who can teach.
            No money. No tutors. Just peers helping peers — with real reputation at stake.
          </p>
          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <Link to="/register" className="inline-flex items-center justify-center gap-2 bg-white text-blue-700 font-semibold px-8 py-3.5 rounded-xl hover:bg-blue-50 transition-colors text-lg">
              Get started free <ArrowRight className="h-5 w-5" />
            </Link>
            <Link to="/discover" className="inline-flex items-center justify-center gap-2 bg-white/15 text-white font-semibold px-8 py-3.5 rounded-xl hover:bg-white/25 transition-colors text-lg">
              Browse teachers
            </Link>
          </div>
        </div>
      </section>

      {/* Stats */}
      <section className="bg-white border-b border-gray-100">
        <div className="max-w-5xl mx-auto px-4 py-8 grid grid-cols-2 md:grid-cols-4 gap-6">
          {STATS.map(({ value, label, icon: Icon }) => (
            <div key={label} className="text-center">
              <div className="flex justify-center mb-1">
                <Icon className="h-5 w-5 text-blue-500" />
              </div>
              <div className="text-2xl font-bold text-gray-900">{value}</div>
              <div className="text-sm text-gray-500">{label}</div>
            </div>
          ))}
        </div>
      </section>

      {/* Features */}
      <section className="py-20 bg-gray-50">
        <div className="max-w-5xl mx-auto px-4">
          <div className="text-center mb-14">
            <h2 className="text-3xl font-bold text-gray-900 mb-4">Built for real learning</h2>
            <p className="text-gray-500 text-lg max-w-xl mx-auto">
              Not a tutoring marketplace. Not a social network. A focused tool for peer-to-peer skill exchange.
            </p>
          </div>
          <div className="grid sm:grid-cols-2 gap-6">
            {FEATURES.map((f) => (
              <div key={f.title} className="card flex gap-4">
                <div className="text-3xl shrink-0">{f.icon}</div>
                <div>
                  <h3 className="font-semibold text-gray-900 mb-1">{f.title}</h3>
                  <p className="text-sm text-gray-600 leading-relaxed">{f.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How it works */}
      <section className="py-20 bg-white">
        <div className="max-w-5xl mx-auto px-4">
          <h2 className="text-3xl font-bold text-center text-gray-900 mb-14">How it works</h2>
          <div className="grid sm:grid-cols-3 gap-8 text-center">
            {[
              { step: '01', title: 'List your skills',   desc: 'Tell us what you can teach and what you want to learn. Takes 3 minutes.' },
              { step: '02', title: 'Get matched',        desc: 'We surface the best peer teachers for your exact subject and schedule.' },
              { step: '03', title: 'Swap & earn badges', desc: '45-minute sessions. Rate each other. Build a reputation that lasts.' },
            ].map((item) => (
              <div key={item.step} className="flex flex-col items-center">
                <div className="text-5xl font-black text-blue-100 mb-3">{item.step}</div>
                <h3 className="font-semibold text-gray-900 mb-2">{item.title}</h3>
                <p className="text-sm text-gray-500">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="bg-blue-600 py-16 text-center">
        <h2 className="text-3xl font-bold text-white mb-4">
          Your batch's best teacher is waiting.
        </h2>
        <p className="text-blue-100 mb-8 max-w-md mx-auto">
          Join hundreds of DSU students already exchanging skills every week.
        </p>
        <Link to="/register"
          className="inline-flex items-center gap-2 bg-white text-blue-700 font-semibold px-8 py-3.5 rounded-xl hover:bg-blue-50 transition-colors">
          Create your account <ArrowRight className="h-5 w-5" />
        </Link>
      </section>

      {/* Footer */}
      <footer className="bg-gray-900 text-gray-400 text-sm py-8 text-center">
        <p>© 2026 SkillSwap · Dayananda Sagar University · Built by students, for students.</p>
      </footer>
    </div>
  )
}
