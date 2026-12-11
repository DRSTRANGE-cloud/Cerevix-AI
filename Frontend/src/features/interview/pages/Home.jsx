import { useEffect, useState } from 'react'
import "../style/home.scss"
import { useInterview } from '../hooks/useInterview.js'
import { useNavigate } from 'react-router'
import { useToast } from '../../../components/toast.context.js'
import { getAtsSources } from '../../ats/services/ats.api.js'
import { useAuth } from '../../auth/hooks/useAuth.js'
import Login from '../../auth/pages/Login.jsx'
import { AnimatePresence, motion as Motion } from 'framer-motion'

const Home = () => {

    const { loading, generateReport, reports, getReports, removeReport, clearReports } = useInterview()
    const { showToast } = useToast()
    const { user } = useAuth()
    const [ jobDescription, setJobDescription ] = useState("")
    const [ selfDescription, setSelfDescription ] = useState("")
    const [ resumeFile, setResumeFile ] = useState(null)
    const [ resumeText, setResumeText ] = useState("")
    const [ atsSources, setAtsSources ] = useState([])
    const [ selectedAtsSource, setSelectedAtsSource ] = useState("")
    const [ formError, setFormError ] = useState("")
    const [ authPrompt, setAuthPrompt ] = useState(false)
    const [ lockVisible, setLockVisible ] = useState(false)

    const navigate = useNavigate()

    useEffect(() => {
        if (!user) return
        getReports().catch((error) => showToast(error.message, "error"))
        getAtsSources()
            .then((data) => setAtsSources((data.sources || []).filter((source) => source.resume && source.jobDescription)))
            .catch(() => setAtsSources([]))
    }, [ getReports, showToast, user ])

    const requestUpload = (event) => {
        if (user) return
        event.preventDefault()
        setLockVisible(true)
        window.setTimeout(() => { setLockVisible(false); setAuthPrompt(true) }, 650)
    }

    const handleAtsSourceChange = (event) => {
        const sourceId = event.target.value
        const source = atsSources.find((item) => item._id === sourceId)

        setSelectedAtsSource(sourceId)

        if (!source) {
            return
        }

        setJobDescription(source.jobDescription || "")
        setResumeText(source.resume || "")
        setResumeFile(null)
        setFormError("")
    }

    const handleGenerateReport = async (event) => {
        event.preventDefault()
        setFormError("")

        if (jobDescription.trim().length < 40) {
            setFormError("Paste a fuller job description before generating a plan.")
            return
        }

        if (!resumeFile && !resumeText.trim() && !selfDescription.trim()) {
            setFormError("Upload a resume PDF or add a quick self-description.")
            return
        }

        try {
            const data = await generateReport({ jobDescription, selfDescription, resumeFile, resumeText })
            showToast("Interview plan generated.", "success")
            navigate(`/interview/${data._id}`)
        } catch (error) {
            setFormError(error.message)
        }
    }

    const handleFileChange = (event) => {
        const file = event.target.files?.[0]

        if (!file) {
            setResumeFile(null)
            return
        }

        if (file.type !== "application/pdf") {
            setFormError("Resume upload must be a PDF file.")
            event.target.value = ""
            setResumeFile(null)
            return
        }

        if (file.size > 3 * 1024 * 1024) {
            setFormError("Resume PDF must be 3MB or smaller.")
            event.target.value = ""
            setResumeFile(null)
            return
        }

        setFormError("")
        setResumeFile(file)
        setResumeText("")
        setSelectedAtsSource("")
    }

    const handleRemoveReport = async (event, reportId) => {
        event.stopPropagation()

        if (!window.confirm("Remove this interview plan from your history?")) {
            return
        }

        try {
            await removeReport(reportId)
            showToast("Interview plan removed.", "success")
        } catch (error) {
            showToast(error.message, "error")
        }
    }

    const handleClearReports = async () => {
        if (!window.confirm("Clear all recent interview plans? This cannot be undone.")) {
            return
        }

        try {
            await clearReports()
            showToast("Interview plan history cleared.", "success")
        } catch (error) {
            showToast(error.message, "error")
        }
    }

    if (loading) {
        return (
            <main className='app-shell app-shell--center'>
                <div className="skeleton-card" aria-label="Loading interview plans" />
            </main>
        )
    }

    return (
        <div className='home-page'>
            {/* Page Header */}
            <header className='page-header'>
                <span className="plans-kicker">CAREER PREPARATION WORKSPACE</span>
                <h1>Prepare with clarity.<br/><span className='highlight'>Show up with confidence.</span></h1>
                <p>Turn your resume, target roles and interview preparation into one intelligent career workspace.</p>
            </header>

            {/* Main Card */}
            <form className='interview-card' onSubmit={handleGenerateReport} noValidate>
                <div className='interview-card__body'>

                    {/* Left Panel - Job Description */}
                    <div className='panel panel--left'>
                        <div className='panel__header'>
                            <span className='panel__icon'>
                                <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="2" y="7" width="20" height="14" rx="2" ry="2" /><path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16" /></svg>
                            </span>
                            <h2>Target Job Description</h2>
                            <span className='badge badge--required'>Required</span>
                        </div>
                        <textarea
                            onChange={(e) => { setJobDescription(e.target.value) }}
                            value={jobDescription}
                            className='panel__textarea'
                            placeholder={`Paste the full job description here...\ne.g. 'Senior Frontend Engineer at Google requires proficiency in React, TypeScript, and large-scale system design...'`}
                            maxLength={5000}
                            required
                        />
                        <div className='char-counter'>{jobDescription.length} / 5000 chars</div>
                    </div>

                    {/* Vertical Divider */}
                    <div className='panel-divider' />

                    {/* Right Panel - Profile */}
                    <div className='panel panel--right'>
                        <div className='panel__header'>
                            <span className='panel__icon'>
                                <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" /><circle cx="12" cy="7" r="4" /></svg>
                            </span>
                            <h2>Your Profile</h2>
                        </div>

                        {atsSources.length > 0 && (
                            <div className='reuse-section'>
                                <label className='section-label' htmlFor='atsSource'>Reuse ATS Scan</label>
                                <select id='atsSource' value={selectedAtsSource} onChange={handleAtsSourceChange}>
                                    <option value=''>Choose a previous ATS scan</option>
                                    {atsSources.map((source) => (
                                        <option key={source._id} value={source._id}>
                                            ATS {source.atsScore}% - {new Date(source.createdAt).toLocaleDateString()}
                                        </option>
                                    ))}
                                </select>
                            </div>
                        )}

                        {/* Upload Resume */}
                        <div className='upload-section'>
                            <label className='section-label'>
                                Upload Resume
                                <span className='badge badge--best'>Best Results</span>
                            </label>
                            <label className='dropzone' htmlFor='resume'>
                                <span className='dropzone__icon'>
                                    <svg xmlns="http://www.w3.org/2000/svg" width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="16 16 12 12 8 16" /><line x1="12" y1="12" x2="12" y2="21" /><path d="M20.39 18.39A5 5 0 0 0 18 9h-1.26A8 8 0 1 0 3 16.3" /></svg>
                                </span>
                                <p className='dropzone__title'>Click to upload or drag &amp; drop</p>
                                <p className='dropzone__subtitle'>{resumeFile ? resumeFile.name : resumeText ? "Using resume text from ATS scan" : "PDF only (Max 3MB)"}</p>
                                <input onClick={requestUpload} onChange={handleFileChange} hidden type='file' id='resume' name='resume' accept='application/pdf,.pdf' />
                            </label>
                        </div>

                        {/* OR Divider */}
                        <div className='or-divider'><span>OR</span></div>

                        {/* Quick Self-Description */}
                        <div className='self-description'>
                            <label className='section-label' htmlFor='selfDescription'>Quick Self-Description</label>
                            <textarea
                                onChange={(e) => { setSelfDescription(e.target.value) }}
                                value={selfDescription}
                                id='selfDescription'
                                name='selfDescription'
                                className='panel__textarea panel__textarea--short'
                                placeholder="Briefly describe your experience, key skills, and years of experience if you don't have a resume handy..."
                            />
                        </div>

                        {/* Info Box */}
                        <div className='info-box'>
                            <span className='info-box__icon'>
                                <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="currentColor"><circle cx="12" cy="12" r="10" /><line x1="12" y1="8" x2="12" y2="12" stroke="#1a1f27" strokeWidth="2" /><line x1="12" y1="16" x2="12.01" y2="16" stroke="#1a1f27" strokeWidth="2" /></svg>
                            </span>
                            <p>Either a <strong>Resume</strong> or a <strong>Self Description</strong> is required to generate a personalized plan.</p>
                        </div>
                    </div>
                </div>

                {/* Card Footer */}
                <div className='interview-card__footer'>
                    <span className='footer-info'>AI-Powered Strategy Generation &bull; Approx 30s</span>
                    {formError && <span className="footer-error" role="alert">{formError}</span>}
                    <button
                        type="submit"
                        disabled={loading}
                        className='generate-btn'>
                        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="currentColor"><path d="M12 2l2.4 7.4H22l-6.2 4.5 2.4 7.4L12 17l-6.2 4.3 2.4-7.4L2 9.4h7.6z" /></svg>
                        {loading ? "Generating..." : "Generate My Interview Strategy"}
                    </button>
                </div>
            </form>

            <AnimatePresence>
                {lockVisible && <Motion.div className="auth-lock-overlay" initial={{opacity:0}} animate={{opacity:1}} exit={{opacity:0}}><Motion.div className="auth-lock" initial={{scale:.8,y:12}} animate={{scale:1,y:0}}><span>⌑</span><strong>Your resume is private</strong><small>Sign in to securely continue</small></Motion.div></Motion.div>}
                {authPrompt && <div className="auth-modal-backdrop" role="presentation" onMouseDown={(event)=>{if(event.target===event.currentTarget)setAuthPrompt(false)}}><section className="auth-modal" role="dialog" aria-modal="true" aria-label="Sign in to upload your resume"><button className="auth-modal__close" onClick={()=>setAuthPrompt(false)} aria-label="Close sign in">×</button><Login onAuthenticated={()=>{setAuthPrompt(false);document.getElementById('resume')?.click()}} onCancel={()=>setAuthPrompt(false)} /></section></div>}
            </AnimatePresence>

            {/* Recent Reports List */}
            {reports.length > 0 && (
                <section className='recent-reports'>
                    <div className="recent-reports__header">
                        <h2>My Recent Interview Plans</h2>
                        <button className="button ghost-button" onClick={handleClearReports}>Clear history</button>
                    </div>
                    <ul className='reports-list'>
                        {reports.map(report => (
                            <li key={report._id} className='report-item' onClick={() => navigate(`/interview/${report._id}`)} tabIndex={0}>
                                <div className="report-item__top">
                                    <h3>{report.title || 'Untitled Position'}</h3>
                                    <button aria-label={`Remove ${report.title || "interview plan"}`} onClick={(event) => handleRemoveReport(event, report._id)}>Remove</button>
                                </div>
                                <p className='report-meta'>Generated on {new Date(report.createdAt).toLocaleDateString()}</p>
                                <p className={`match-score ${report.matchScore >= 80 ? 'score--high' : report.matchScore >= 60 ? 'score--mid' : 'score--low'}`}>Match Score: {report.matchScore}%</p>
                            </li>
                        ))}
                    </ul>
                </section>
            )}

            {/* Page Footer */}
        </div>
    )
}

export default Home
