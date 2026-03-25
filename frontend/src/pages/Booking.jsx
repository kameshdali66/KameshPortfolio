import { useState, useEffect } from 'react'
import { getAvailableSlots, createBooking } from '../context/ApiContext'

const Booking = () => {
  const [selectedDate, setSelectedDate] = useState('')
  const [availableSlots, setAvailableSlots] = useState([])
  const [selectedSlot, setSelectedSlot] = useState('')
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    session_type: 'interview',
    notes: ''
  })
  const [submitted, setSubmitted] = useState(false)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    document.title = 'Book a Session | Kamesh Dali'
  }, [])

  // Generate next 14 days
  const today = new Date()
  const dates = Array.from({ length: 14 }, (_, i) => {
    const d = new Date(today)
    d.setDate(d.getDate() + i + 1) // Start from tomorrow
    return d.toISOString().split('T')[0]
  })

  useEffect(() => {
    if (selectedDate) {
      getAvailableSlots(selectedDate)
        .then(res => {
          setAvailableSlots(res.data.slots)
          setSelectedSlot('')
        })
        .catch(err => console.error('Error:', err))
    }
  }, [selectedDate])

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!selectedDate || !selectedSlot) {
      setError('Please select a date and time slot')
      return
    }

    setLoading(true)
    setError('')

    try {
      await createBooking({
        ...formData,
        booking_date: selectedDate,
        timeslot: selectedSlot
      })
      setSubmitted(true)
    } catch (err) {
      setError(err.response?.data?.detail || 'Something went wrong')
    } finally {
      setLoading(false)
    }
  }

  if (submitted) {
    return (
      <div className="min-h-screen py-16">
        <div className="max-w-md mx-auto px-4 text-center">
          <div className="bg-green-500/20 text-green-400 p-6 rounded-xl mb-6">
            <svg className="w-16 h-16 mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
            </svg>
            <h2 className="text-2xl font-bold mb-2">Booking Confirmed!</h2>
            <p>You will receive a confirmation. See you at the session!</p>
          </div>
          <button onClick={() => setSubmitted(false)} className="btn-primary">
            Book Another Session
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen py-16">
      <div className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8">
        <h1 className="text-4xl font-bold mb-8 text-center">Book a Session</h1>
        <p className="text-slate-400 text-center mb-8">
          Interview preparation or career counseling - 1 hour sessions
        </p>

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Date Selection */}
          <div>
            <label className="block text-sm font-medium mb-2">Select Date</label>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
              {dates.map((date) => (
                <button
                  key={date}
                  type="button"
                  onClick={() => setSelectedDate(date)}
                  className={`p-2 rounded-lg text-sm transition-colors ${
                    selectedDate === date
                      ? 'bg-accent-primary text-white'
                      : 'bg-bg-surface border border-slate-700 hover:border-accent-primary'
                  }`}
                >
                  {new Date(date).toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' })}
                </button>
              ))}
            </div>
          </div>

          {/* Time Slot Selection */}
          {selectedDate && (
            <div>
              <label className="block text-sm font-medium mb-2">Select Time Slot</label>
              {availableSlots.length > 0 ? (
                <div className="grid grid-cols-3 md:grid-cols-5 gap-2">
                  {availableSlots.map((slot) => (
                    <button
                      key={slot}
                      type="button"
                      onClick={() => setSelectedSlot(slot)}
                      className={`p-2 rounded-lg text-sm transition-colors ${
                        selectedSlot === slot
                          ? 'bg-accent-cyan text-bg-primary font-medium'
                          : 'bg-bg-surface border border-slate-700 hover:border-accent-cyan'
                      }`}
                    >
                      {slot}
                    </button>
                  ))}
                </div>
              ) : (
                <p className="text-slate-500">No available slots for this date</p>
              )}
            </div>
          )}

          {/* Session Type */}
          <div>
            <label className="block text-sm font-medium mb-2">Session Type</label>
            <div className="flex gap-4">
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="radio"
                  name="session_type"
                  value="interview"
                  checked={formData.session_type === 'interview'}
                  onChange={(e) => setFormData({ ...formData, session_type: e.target.value })}
                  className="text-accent-primary"
                />
                <span>Interview Prep</span>
              </label>
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="radio"
                  name="session_type"
                  value="counseling"
                  checked={formData.session_type === 'counseling'}
                  onChange={(e) => setFormData({ ...formData, session_type: e.target.value })}
                  className="text-accent-primary"
                />
                <span>Career Counseling</span>
              </label>
            </div>
          </div>

          {/* Optional Fields */}
          <div className="grid md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium mb-2">Name (optional)</label>
              <input
                type="text"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                className="input-field"
                placeholder="Your name"
                maxLength={100}
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-2">Email (optional)</label>
              <input
                type="email"
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                className="input-field"
                placeholder="your@email.com"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium mb-2">Phone (optional)</label>
            <input
              type="tel"
              value={formData.phone}
              onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
              className="input-field"
              placeholder="+1 234 567 8900"
              maxLength={20}
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-2">Notes (optional)</label>
            <textarea
              value={formData.notes}
              onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
              className="input-field min-h-[100px]"
              placeholder="Anything you'd like to discuss..."
              maxLength={2000}
            />
          </div>

          {error && (
            <div className="text-red-400 text-sm">{error}</div>
          )}

          <button
            type="submit"
            disabled={loading || !selectedDate || !selectedSlot}
            className="w-full btn-primary py-3 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {loading ? 'Booking...' : 'Book Session'}
          </button>
        </form>
      </div>
    </div>
  )
}

export default Booking