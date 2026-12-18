import { Activity, HeartPulse, ShieldCheck } from 'lucide-react'

export default function AuthLayout({ children, eyebrow, title, description, footer }) {
  return (
    <main className="auth-page">
      <section className="auth-story" aria-label="CareLoop">
        <a className="brand" href="/login" aria-label="CareLoop home">
          <span className="brand-mark"><HeartPulse size={23} strokeWidth={2.2} /></span>
          <span>careloop</span>
        </a>
        <div className="story-content">
          <span className="story-kicker"><Activity size={15} /> Care that stays connected</span>
          <h1>Better follow-ups.<br />Healthier tomorrows.</h1>
          <p>One calm place to keep your care team in the loop and your recovery moving forward.</p>
          <div className="care-note">
            <span className="care-note-icon"><ShieldCheck size={19} /></span>
            <span><strong>Your care, thoughtfully connected</strong><small>Private, personal, and focused on you.</small></span>
          </div>
        </div>
        <div className="story-orbit story-orbit-one" />
        <div className="story-orbit story-orbit-two" />
        <p className="story-caption">A little more support, every step of the way.</p>
      </section>

      <section className="auth-main">
        <div className="auth-card">
          <div className="auth-heading">
            <p className="auth-eyebrow">{eyebrow}</p>
            <h2>{title}</h2>
            <p className="auth-description">{description}</p>
          </div>
          {children}
          <p className="auth-footer">{footer}</p>
        </div>
        <p className="auth-privacy"><ShieldCheck size={14} /> Your health information is handled with care.</p>
      </section>
    </main>
  )
}
