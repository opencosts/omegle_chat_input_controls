import { Link } from 'react-router-dom';
import AppShell from '../components/layout/AppShell.jsx';

function VideoIcon() {
  return (
    <svg viewBox="0 0 48 48" aria-hidden="true">
      <rect x="5" y="12" width="27" height="24" rx="7" />
      <path d="m32 20 11-6v20l-11-6" />
    </svg>
  );
}

function TextIcon() {
  return (
    <svg viewBox="0 0 48 48" aria-hidden="true">
      <path d="M8 10h32v23H24l-11 8v-8H8z" />
      <path d="M16 19h16M16 25h11" />
    </svg>
  );
}

export default function HomePage() {
  return (
    <AppShell className="home-shell">
      <main className="home-content">
        <section className="home-hero">
          <p className="home-eyebrow"><span /> A better way to meet someone new</p>
          <h1>Good conversations<br /><span>start here.</span></h1>
          <p className="home-intro">
            Meet people from around the world, one conversation at a time.
            Choose how you want to connect.
          </p>
          <div className="chat-choice-grid">
            <Link className="chat-choice-card video-choice" to="/video">
              <span className="choice-icon"><VideoIcon /></span>
              <span className="choice-content">
                <span className="choice-eyebrow">SEE WHO YOU MEET</span>
                <strong>Video chat</strong>
                <span className="choice-description">Make a more personal connection face to face.</span>
                <span className="choice-link">Start with video <span aria-hidden="true">↗</span></span>
              </span>
              <span className="choice-decoration video-decoration" aria-hidden="true" />
            </Link>
            <Link className="chat-choice-card text-choice" to="/text">
              <span className="choice-icon"><TextIcon /></span>
              <span className="choice-content">
                <span className="choice-eyebrow">KEEP IT EASY</span>
                <strong>Text chat</strong>
                <span className="choice-description">Start with a message and let the conversation flow.</span>
                <span className="choice-link">Start with text <span aria-hidden="true">↗</span></span>
              </span>
              <span className="choice-decoration text-decoration" aria-hidden="true" />
            </Link>
          </div>
          <p className="home-safety"><span aria-hidden="true">✦</span> Be kind, protect your privacy, and leave any conversation whenever you like.</p>
        </section>
      </main>
    </AppShell>
  );
}
