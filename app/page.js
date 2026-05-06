'use client'

import { useState, useEffect } from 'react'
import { addJob, getJobs, updateJob, deleteJob } from '../lib/jobs'

export default function Home() {
  const [jobs, setJobs] = useState([])
  const [loading, setLoading] = useState(true)
  const [formData, setFormData] = useState({
    company: '',
    position: '',
    status: 'applied',
    dateApplied: '',
    notes: '',
    jobDescription: '',
    userExperience: ''
  })

  const [isPro, setIsPro] = useState(false)

  // AI Features State
  const [aiLoading, setAiLoading] = useState(false)
  const [aiResults, setAiResults] = useState({
    rewrittenResume: '',
    jobAnalysis: '',
    coverLetter: '',
    interviewQuestions: ''
  })
  const [activeAiTab, setActiveAiTab] = useState('')

  // Load jobs from Firebase on component mount
  useEffect(() => {
    loadJobs()
    const savedPro = localStorage.getItem('jobTrackerPro')
    setIsPro(savedPro === 'true')
    if (typeof window !== 'undefined') {
      const params = new URLSearchParams(window.location.search)
      if (params.get('success') === 'true') {
        setIsPro(true)
        localStorage.setItem('jobTrackerPro', 'true')
        alert('Payment successful! Pro features are now enabled.')
      }
      if (params.get('canceled') === 'true') {
        alert('Payment canceled. Pro features are still locked.')
      }
    }
  }, [])

  const loadJobs = async () => {
    try {
      const jobsData = await getJobs()
      setJobs(jobsData)
    } catch (error) {
      console.error('Error loading jobs:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleInputChange = (e) => {
    const { name, value } = e.target
    setFormData(prev => ({
      ...prev,
      [name]: value
    }))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!isPro && jobs.length >= 5) {
      alert('Free users can track up to 5 jobs. Upgrade to Pro for unlimited tracking and AI features.')
      return
    }
    if (formData.company && formData.position) {
      try {
        const newJob = await addJob(formData)
        setJobs([newJob, ...jobs])
        setFormData({
          company: '',
          position: '',
          status: 'applied',
          dateApplied: '',
          notes: '',
          jobDescription: '',
          userExperience: ''
        })
      } catch (error) {
        console.error('Error adding job:', error)
        alert('Error adding job. Please try again.')
      }
    }
  }

  const startCheckout = async () => {
    try {
      const response = await fetch('/api/checkout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' }
      })
      const data = await response.json()
      if (!response.ok) throw new Error(data.error || 'Failed to create checkout session')
      window.location.href = data.url
    } catch (error) {
      console.error('Checkout error:', error)
      alert('Unable to start checkout. Please try again later.')
    }
  }

  const handleDeleteJob = async (id) => {
    if (confirm('Are you sure you want to delete this job application?')) {
      try {
        await deleteJob(id)
        setJobs(jobs.filter(job => job.id !== id))
      } catch (error) {
        console.error('Error deleting job:', error)
        alert('Error deleting job. Please try again.')
      }
    }
  }

  const handleUpdateJobStatus = async (id, newStatus) => {
    try {
      await updateJob(id, { status: newStatus })
      setJobs(jobs.map(job =>
        job.id === id ? { ...job, status: newStatus } : job
      ))
    } catch (error) {
      console.error('Error updating job status:', error)
      alert('Error updating job status. Please try again.')
    }
  }

  const callAiEndpoint = async (type, payload) => {
    const response = await fetch('/api/openai', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ type, ...payload })
    })

    if (!response.ok) {
      const errorData = await response.json().catch(() => null)
      throw new Error(errorData?.error || 'AI request failed')
    }

    const data = await response.json()
    return data.result
  }

  // AI Functions
  const handleRewriteResume = async () => {
    if (!isPro) {
      alert('Resume rewriting is available only for Pro subscribers. Please upgrade to unlock AI features.')
      return
    }
    if (!formData.jobDescription || !formData.userExperience) {
      alert('Please fill in both job description and user experience fields.')
      return
    }

    setAiLoading(true)
    setActiveAiTab('resume')
    try {
      const result = await callAiEndpoint('rewriteResume', {
        jobDescription: formData.jobDescription,
        userExperience: formData.userExperience
      })
      setAiResults(prev => ({ ...prev, rewrittenResume: result }))
    } catch (error) {
      alert(error.message)
    } finally {
      setAiLoading(false)
    }
  }

  const handleAnalyzeJob = async () => {
    if (!isPro) {
      alert('Job analysis is available only for Pro subscribers. Please upgrade to unlock AI features.')
      return
    }
    if (!formData.jobDescription) {
      alert('Please fill in the job description field.')
      return
    }

    setAiLoading(true)
    setActiveAiTab('analysis')
    try {
      const result = await callAiEndpoint('analyzeJobDescription', {
        jobDescription: formData.jobDescription
      })
      setAiResults(prev => ({ ...prev, jobAnalysis: result }))
    } catch (error) {
      alert(error.message)
    } finally {
      setAiLoading(false)
    }
  }

  const handleGenerateCoverLetter = async () => {
    if (!isPro) {
      alert('Cover letter generation is available only for Pro subscribers. Please upgrade to unlock AI features.')
      return
    }
    if (!formData.jobDescription || !formData.userExperience || !formData.company || !formData.position) {
      alert('Please fill in job description, user experience, company, and position fields.')
      return
    }

    setAiLoading(true)
    setActiveAiTab('cover')
    try {
      const result = await callAiEndpoint('generateCoverLetter', {
        jobDescription: formData.jobDescription,
        userExperience: formData.userExperience,
        company: formData.company,
        position: formData.position
      })
      setAiResults(prev => ({ ...prev, coverLetter: result }))
    } catch (error) {
      alert(error.message)
    } finally {
      setAiLoading(false)
    }
  }

  const handleGenerateInterviewQuestions = async () => {
    if (!isPro) {
      alert('Interview questions are available only for Pro subscribers. Please upgrade to unlock AI features.')
      return
    }
    if (!formData.jobDescription) {
      alert('Please fill in the job description field.')
      return
    }

    setAiLoading(true)
    setActiveAiTab('interview')
    try {
      const result = await callAiEndpoint('generateInterviewQuestions', {
        jobDescription: formData.jobDescription
      })
      setAiResults(prev => ({ ...prev, interviewQuestions: result }))
    } catch (error) {
      alert(error.message)
    } finally {
      setAiLoading(false)
    }
  }

  const statusColors = {
    applied: 'bg-blue-100 text-blue-800 border-blue-200',
    interview: 'bg-yellow-100 text-yellow-800 border-yellow-200',
    rejected: 'bg-red-100 text-red-800 border-red-200'
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-blue-50 to-blue-100">
      <div className="bg-gradient-to-r from-blue-600 to-blue-700 text-white py-12 px-8 shadow-lg">
        <div className="max-w-6xl mx-auto">
          <h1 className="text-6xl font-bold mb-4">💼 Job Tracker</h1>
          <p className="text-xl text-blue-100">Track your job applications and interview progress</p>
        </div>
      </div>
      <div className="max-w-6xl mx-auto px-8 py-12">
        <div className="mb-8 inline-flex items-center rounded-full px-6 py-3 text-base font-semibold bg-blue-50 shadow-md border border-blue-200 text-blue-700">
          {isPro ? 'Pro Subscriber: Unlimited jobs + AI resume tools' : 'Free Tier: Track up to 5 jobs, AI features locked'}
        </div>

        <div className="grid md:grid-cols-3 gap-8">
          {/* Form */}
          <div className="md:col-span-1">
            <div className="bg-white rounded-xl shadow-lg p-8 border-t-4 border-blue-600">
              <h2 className="text-3xl font-bold text-blue-900 mb-8">Add New Application</h2>
              <form onSubmit={handleSubmit} className="space-y-6">
                <div>
                  <label className="block text-base font-semibold text-blue-900 mb-3">Company</label>
                  <input
                    type="text"
                    name="company"
                    value={formData.company}
                    onChange={handleInputChange}
                    placeholder="e.g., Google, Microsoft"
                    className="w-full px-4 py-3 text-lg border-2 border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 focus:outline-none"
                    required
                  />
                </div>

                <div>
                  <label className="block text-base font-semibold text-blue-900 mb-3">Position</label>
                  <input
                    type="text"
                    name="position"
                    value={formData.position}
                    onChange={handleInputChange}
                    placeholder="e.g., Software Engineer"
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    required
                  />
                </div>

                <div>
                  <label className="block text-base font-semibold text-blue-900 mb-3">Status</label>
                  <select
                    name="status"
                    value={formData.status}
                    onChange={handleInputChange}
                    className="w-full px-4 py-3 text-lg border-2 border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 focus:outline-none"
                  >
                    <option value="applied">Applied</option>
                    <option value="interview">Interview</option>
                    <option value="rejected">Rejected</option>
                  </select>
                </div>

                <div>
                  <label className="block text-base font-semibold text-blue-900 mb-3">Date Applied</label>
                  <input
                    type="date"
                    name="dateApplied"
                    value={formData.dateApplied}
                    onChange={handleInputChange}
                    className="w-full px-4 py-3 text-lg border-2 border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-base font-semibold text-blue-900 mb-3">Notes</label>
                  <textarea
                    name="notes"
                    value={formData.notes}
                    onChange={handleInputChange}
                    placeholder="Add any notes here..."
                    className="w-full px-4 py-3 text-lg border-2 border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 focus:outline-none"
                    rows="3"
                  ></textarea>
                </div>

                <div>
                  <label className="block text-base font-semibold text-blue-900 mb-3">Job Description</label>
                  <textarea
                    name="jobDescription"
                    value={formData.jobDescription}
                    onChange={handleInputChange}
                    placeholder="Paste the job description from the listing here..."
                    className="w-full px-4 py-3 text-lg border-2 border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 focus:outline-none"
                    rows="4"
                  ></textarea>
                </div>

                <div>
                  <label className="block text-base font-semibold text-blue-900 mb-3">User Experience</label>
                  <textarea
                    name="userExperience"
                    value={formData.userExperience}
                    onChange={handleInputChange}
                    placeholder="Describe your relevant experience for this role..."
                    className="w-full px-4 py-3 text-lg border-2 border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 focus:outline-none"
                    rows="3"
                  ></textarea>
                </div>

                <button
                  type="submit"
                  className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold text-lg py-3 px-6 rounded-lg transition duration-200"
                >
                  Add Application
                </button>
              </form>
            </div>

            <div className="bg-white rounded-xl shadow-lg p-8 mt-8 border-t-4 border-blue-600">
              <h3 className="text-3xl font-bold text-blue-900 mb-6">💳 Pricing Plans</h3>
              <div className="grid gap-6">
                <div className="border-2 border-gray-300 rounded-lg p-6 bg-gray-50">
                  <h4 className="text-xl font-bold text-gray-900">Free</h4>
                  <p className="text-base text-gray-700 mt-3">Track up to 5 jobs</p>
                  <p className="text-base text-gray-700">No AI resume tools</p>
                </div>
                <div className="border-2 border-blue-300 rounded-lg p-6 bg-blue-50">
                  <div className="flex items-center justify-between">
                    <div>
                      <h4 className="text-xl font-bold text-blue-900">Pro</h4>
                      <p className="text-base text-blue-800 mt-3">Unlimited jobs + AI resume generator</p>
                    </div>
                    <div className="text-4xl font-bold text-blue-900">$5/mo</div>
                  </div>
                  <button
                    type="button"
                    onClick={startCheckout}
                    className="mt-6 w-full bg-blue-600 hover:bg-blue-700 text-white font-bold text-lg py-3 px-4 rounded-lg transition duration-200"
                  >
                    Upgrade to Pro
                  </button>
                </div>
              </div>
            </div>

            {/* AI Features */}
            <div className="bg-white rounded-lg shadow-lg p-6 mt-6">
              <h3 className="text-xl font-bold text-gray-800 mb-4">🤖 AI-Powered Tools</h3>
              <div className="grid grid-cols-2 gap-3 mb-4">
                <button
                  onClick={handleRewriteResume}
                  disabled={aiLoading}
                  className="bg-purple-600 hover:bg-purple-700 disabled:bg-purple-400 text-white font-medium py-2 px-3 rounded-lg transition duration-200 text-sm"
                >
                  {aiLoading && activeAiTab === 'resume' ? 'Rewriting...' : 'Rewrite Resume'}
                </button>
                <button
                  onClick={handleAnalyzeJob}
                  disabled={aiLoading}
                  className="bg-green-600 hover:bg-green-700 disabled:bg-green-400 text-white font-medium py-2 px-3 rounded-lg transition duration-200 text-sm"
                >
                  {aiLoading && activeAiTab === 'analysis' ? 'Analyzing...' : 'Analyze Job'}
                </button>
                <button
                  onClick={handleGenerateCoverLetter}
                  disabled={aiLoading}
                  className="bg-indigo-600 hover:bg-indigo-700 disabled:bg-indigo-400 text-white font-medium py-2 px-3 rounded-lg transition duration-200 text-sm"
                >
                  {aiLoading && activeAiTab === 'cover' ? 'Generating...' : 'Cover Letter'}
                </button>
                <button
                  onClick={handleGenerateInterviewQuestions}
                  disabled={aiLoading}
                  className="bg-orange-600 hover:bg-orange-700 disabled:bg-orange-400 text-white font-medium py-2 px-3 rounded-lg transition duration-200 text-sm"
                >
                  {aiLoading && activeAiTab === 'interview' ? 'Generating...' : 'Interview Qs'}
                </button>
              </div>

              {/* AI Results */}
              {aiResults.rewrittenResume && activeAiTab === 'resume' && (
                <div className="mt-4 p-4 bg-purple-50 rounded-lg border border-purple-200">
                  <h4 className="font-semibold text-purple-800 mb-2">📝 Rewritten Resume</h4>
                  <div className="text-sm text-gray-700 whitespace-pre-wrap">{aiResults.rewrittenResume}</div>
                </div>
              )}

              {aiResults.jobAnalysis && activeAiTab === 'analysis' && (
                <div className="mt-4 p-4 bg-green-50 rounded-lg border border-green-200">
                  <h4 className="font-semibold text-green-800 mb-2">🔍 Job Analysis</h4>
                  <div className="text-sm text-gray-700 whitespace-pre-wrap">{aiResults.jobAnalysis}</div>
                </div>
              )}

              {aiResults.coverLetter && activeAiTab === 'cover' && (
                <div className="mt-4 p-4 bg-indigo-50 rounded-lg border border-indigo-200">
                  <h4 className="font-semibold text-indigo-800 mb-2">✉️ Generated Cover Letter</h4>
                  <div className="text-sm text-gray-700 whitespace-pre-wrap">{aiResults.coverLetter}</div>
                </div>
              )}

              {aiResults.interviewQuestions && activeAiTab === 'interview' && (
                <div className="mt-4 p-4 bg-orange-50 rounded-lg border border-orange-200">
                  <h4 className="font-semibold text-orange-800 mb-2">❓ Interview Questions</h4>
                  <div className="text-sm text-gray-700 whitespace-pre-wrap">{aiResults.interviewQuestions}</div>
                </div>
              )}
            </div>
          </div>

          {/* Job List */}
          <div className="md:col-span-2">
            <div className="bg-white rounded-xl shadow-lg p-8 border-t-4 border-blue-600">
              <h2 className="text-3xl font-bold text-blue-900 mb-8">
                All Job Applications ({jobs.length})
              </h2>

              {loading ? (
                <div className="text-center py-12">
                  <p className="text-gray-600 text-xl">Loading applications...</p>
                </div>
              ) : jobs.length === 0 ? (
                <div className="text-center py-12">
                  <p className="text-gray-600 text-xl">No applications yet. Start adding them above!</p>
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="min-w-full bg-white border-2 border-gray-300 rounded-lg shadow-md">
                    <thead className="bg-blue-600 border-b-2 border-blue-700">
                      <tr>
                        <th className="px-6 py-4 text-left text-sm font-bold text-white uppercase tracking-wider sm:px-6">
                          Company
                        </th>
                        <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider sm:px-6">
                          Position
                        </th>
                        <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider sm:px-6">
                          Status
                        </th>
                        <th className="hidden md:table-cell px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider sm:px-6">
                          Date Applied
                        </th>
                        <th className="hidden lg:table-cell px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider sm:px-6">
                          Notes
                        </th>
                        <th className="hidden xl:table-cell px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider sm:px-6">
                          Job Description
                        </th>
                        <th className="hidden xl:table-cell px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider sm:px-6">
                          User Experience
                        </th>
                        <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider sm:px-6">
                          Actions
                        </th>
                      </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-gray-200">
                      {jobs.map(job => (
                        <tr key={job.id} className="hover:bg-gray-50 transition-colors">
                          <td className="px-4 py-4 whitespace-nowrap sm:px-6">
                            <div className="text-sm font-medium text-gray-900">{job.company}</div>
                          </td>
                          <td className="px-4 py-4 whitespace-nowrap sm:px-6">
                            <div className="text-sm text-gray-900">{job.position}</div>
                          </td>
                          <td className="px-4 py-4 whitespace-nowrap sm:px-6">
                            <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full border ${statusColors[job.status]}`}>
                              {job.status.charAt(0).toUpperCase() + job.status.slice(1)}
                            </span>
                          </td>
                          <td className="hidden md:table-cell px-4 py-4 whitespace-nowrap text-sm text-gray-500 sm:px-6">
                            {job.dateApplied || 'Not specified'}
                          </td>
                          <td className="hidden lg:table-cell px-4 py-4 text-sm text-gray-500 max-w-xs truncate sm:px-6" title={job.notes}>
                            {job.notes || 'No notes'}
                          </td>
                          <td className="hidden xl:table-cell px-4 py-4 text-sm text-gray-500 max-w-xs truncate sm:px-6" title={job.jobDescription}>
                            {job.jobDescription || 'No description'}
                          </td>
                          <td className="hidden xl:table-cell px-4 py-4 text-sm text-gray-500 max-w-xs truncate sm:px-6" title={job.userExperience}>
                            {job.userExperience || 'No experience'}
                          </td>
                          <td className="px-4 py-4 whitespace-nowrap text-sm font-medium sm:px-6">
                            <div className="flex flex-col sm:flex-row gap-2">
                              <select
                                value={job.status}
                                onChange={(e) => handleUpdateJobStatus(job.id, e.target.value)}
                                className="text-xs px-2 py-1 border border-gray-300 rounded focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                              >
                                <option value="applied">Applied</option>
                                <option value="interview">Interview</option>
                                <option value="rejected">Rejected</option>
                              </select>
                              <button
                                onClick={() => handleDeleteJob(job.id)}
                                className="text-red-600 hover:text-red-900 font-medium text-xs sm:text-sm"
                              >
                                Delete
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>

            {/* Stats */}
            {jobs.length > 0 && (
              <div className="mt-8">
                <h3 className="text-lg font-semibold text-gray-800 mb-4">Application Statistics</h3>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div className="bg-white rounded-lg shadow border border-gray-200 p-4 text-center">
                    <p className="text-gray-600 text-sm font-medium">Total Applications</p>
                    <p className="text-3xl font-bold text-gray-900 mt-2">{jobs.length}</p>
                  </div>
                  <div className="bg-blue-50 rounded-lg shadow border border-blue-200 p-4 text-center">
                    <p className="text-blue-700 text-sm font-medium">Applied</p>
                    <p className="text-3xl font-bold text-blue-900 mt-2">{jobs.filter(j => j.status === 'applied').length}</p>
                  </div>
                  <div className="bg-yellow-50 rounded-lg shadow border border-yellow-200 p-4 text-center">
                    <p className="text-yellow-700 text-sm font-medium">Interview</p>
                    <p className="text-3xl font-bold text-yellow-900 mt-2">{jobs.filter(j => j.status === 'interview').length}</p>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
