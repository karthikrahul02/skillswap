import { useState } from 'react'
import { X } from 'lucide-react'
import { useCreateReviewMutation } from '../features/reviews/reviewsApi'
import { StarRating } from './ui'
import toast from 'react-hot-toast'

export default function ReviewModal({ session, currentUserId, onClose }) {
  const [overall,  setOverall]  = useState(0)
  const [clarity,  setClarity]  = useState(0)
  const [prep,     setPrep]     = useState(0)
  const [comment,  setComment]  = useState('')
  const [createReview, { isLoading }] = useCreateReviewMutation()

  const isTeacher    = session.teacher_id === currentUserId
  const revieweeName = isTeacher ? session.learner?.name : session.teacher?.name

  const handleSubmit = async () => {
    if (!overall) return toast.error('Please give an overall rating.')
    try {
      await createReview({
        sessionId: session.id,
        overallRating: overall,
        clarityRating: clarity || null,
        prepRating:    prep    || null,
        comment:       comment || null,
      }).unwrap()
      toast.success('Review submitted!')
      onClose()
    } catch (err) {
      toast.error(err?.data?.error || 'Failed to submit review.')
    }
  }

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md">
        {/* Header */}
        <div className="flex items-center justify-between px-6 pt-5 pb-4 border-b border-gray-100">
          <h2 className="text-lg font-semibold">Review Session</h2>
          <button onClick={onClose} className="p-1.5 rounded-lg hover:bg-gray-100">
            <X className="h-5 w-5 text-gray-500" />
          </button>
        </div>

        <div className="px-6 py-5 space-y-5">
          <p className="text-sm text-gray-600">
            How was your session with <strong>{revieweeName}</strong> on{' '}
            <strong>{session.subject}</strong>?
          </p>

          <div>
            <label className="label">Overall Experience *</label>
            <StarRating value={overall} onChange={setOverall} />
          </div>

          {!isTeacher && (
            <>
              <div>
                <label className="label">Clarity of Explanation</label>
                <StarRating value={clarity} onChange={setClarity} />
              </div>
              <div>
                <label className="label">Teacher Preparation</label>
                <StarRating value={prep} onChange={setPrep} />
              </div>
            </>
          )}

          <div>
            <label className="label">Written Review (optional)</label>
            <textarea
              className="input resize-none h-24"
              placeholder="Share what made this session helpful or how it could be better..."
              value={comment}
              onChange={e => setComment(e.target.value)}
              maxLength={300}
            />
            <p className="text-xs text-gray-400 text-right mt-1">{comment.length}/300</p>
          </div>
        </div>

        <div className="px-6 pb-5 flex gap-3">
          <button onClick={onClose} className="btn-secondary flex-1">Cancel</button>
          <button onClick={handleSubmit} disabled={isLoading || !overall} className="btn-primary flex-1">
            {isLoading ? 'Submitting...' : 'Submit Review'}
          </button>
        </div>
      </div>
    </div>
  )
}
