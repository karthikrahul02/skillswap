import { useState } from 'react'
import { useGetTeachListingsQuery } from '../features/skills/skillsApi'
import TeacherCard from '../components/TeacherCard'
import { LoadingSpinner, EmptyState } from '../components/ui'
import { Search, SlidersHorizontal } from 'lucide-react'
import { Link } from 'react-router-dom'

const POPULAR = ['DSA','DBMS','OS','Computer Networks','System Design',
                 'Python','React','Machine Learning','UI/UX','Math']
const YEARS   = ['All years','1','2','3','4']
const SORTS   = [{ value:'rating',   label:'Highest Rated' }, { value:'sessions', label:'Most Sessions' }]

export default function Discovery() {
  const [subject, setSubject] = useState('')
  const [year,    setYear]    = useState('')
  const [sort,    setSort]    = useState('rating')
  const [search,  setSearch]  = useState('')

  const params = {}
  if (subject) params.subject = subject
  if (year && year !== 'All years') params.year = year
  if (sort)    params.sort    = sort

  const { data: listings = [], isLoading } = useGetTeachListingsQuery(params)

  const filtered = search
    ? listings.filter(l =>
        l.subject.toLowerCase().includes(search.toLowerCase()) ||
        l.user?.name.toLowerCase().includes(search.toLowerCase())
      )
    : listings

  return (
    <div className="max-w-6xl mx-auto px-4 py-8">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-gray-900 mb-1">Discover Teachers</h1>
        <p className="text-gray-500">Find peers who can teach exactly what you need.</p>
      </div>

      {/* Search bar */}
      <div className="relative mb-6">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400" />
        <input
          className="input pl-10 text-base py-3"
          placeholder="Search by subject or teacher name..."
          value={search}
          onChange={e => setSearch(e.target.value)}
        />
      </div>

      {/* Popular subjects */}
      <div className="flex flex-wrap gap-2 mb-6">
        {POPULAR.map(s => (
          <button key={s} onClick={() => setSubject(subject === s ? '' : s)}
            className={`px-3 py-1 rounded-full text-sm font-medium transition-colors
              ${subject === s ? 'bg-blue-600 text-white' : 'bg-white text-gray-600 border border-gray-200 hover:border-blue-300'}`}>
            {s}
          </button>
        ))}
      </div>

      {/* Filters */}
      <div className="flex items-center gap-3 mb-6 flex-wrap">
        <SlidersHorizontal className="h-4 w-4 text-gray-400" />
        <select className="input w-auto text-sm py-1.5" value={year} onChange={e => setYear(e.target.value)}>
          {YEARS.map(y => <option key={y} value={y === 'All years' ? '' : y}>{y}</option>)}
        </select>
        <select className="input w-auto text-sm py-1.5" value={sort} onChange={e => setSort(e.target.value)}>
          {SORTS.map(s => <option key={s.value} value={s.value}>{s.label}</option>)}
        </select>
        <span className="text-sm text-gray-500 ml-auto">{filtered.length} teacher{filtered.length !== 1 ? 's' : ''} found</span>
      </div>

      {/* Results */}
      {isLoading ? (
        <div className="py-16"><LoadingSpinner size="lg" /></div>
      ) : filtered.length > 0 ? (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtered.map(l => <TeacherCard key={l.id} listing={l} />)}
        </div>
      ) : (
        <EmptyState icon="🔍" title="No teachers found"
          description="Try a different subject or clear your filters."
          action={<button onClick={() => { setSubject(''); setSearch('') }} className="btn-secondary">Clear filters</button>} />
      )}
    </div>
  )
}
