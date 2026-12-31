import { Link } from 'react-router-dom';
import AdSenseSlot from '../components/common/AdSenseSlot.jsx';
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

const faqs = [
  {
    question: 'Is OmegleFriends.com free to use?',
    answer: 'Yes. You can start a text or video conversation without paying or creating a profile.',
  },
  {
    question: 'How does random video chat work?',
    answer: 'Choose video chat and start looking for a match. Your browser requests camera and microphone access together when you begin; you can also choose text chat instead.',
  },
  {
    question: 'Can I talk to strangers online without using my camera?',
    answer: 'Yes. Choose text chat to meet someone new without turning on your camera or microphone.',
  },
  {
    question: 'Does OmegleFriends.com store messages or video?',
    answer: 'Chat messages, audio, and video are not stored by the app. Optional tracking, when enabled by a user, records limited connection metadata and encrypted IP details for up to 30 days.',
  },
  {
    question: 'Is random video chat completely anonymous?',
    answer: 'No online chat can promise complete anonymity. Avoid sharing your address, phone number, passwords, or other details that could identify you.',
  },
  {
    question: 'Can I leave a conversation whenever I want?',
    answer: 'Yes. Use the Stop control to leave a conversation or cancel a search.',
  },
];

function scrollToSection(event, sectionId) {
  event.preventDefault();
  window.history.replaceState(null, '', `#${sectionId}`);
  document.getElementById(sectionId)?.scrollIntoView({
    behavior: 'smooth',
    block: 'start',
  });
}

export default function HomePage() {
  return (
    <AppShell className="home-shell">
      <main className="home-content">
        <section className="home-hero" aria-labelledby="home-title">
          <p className="home-eyebrow"><span /> A fresh conversation, whenever you feel like one</p>
          <h1 id="home-title">Random video chat,<br /><span>without the awkward setup.</span></h1>
          <p className="home-intro">
            OmegleFriends.com helps you meet new people through a spontaneous video or text
            conversation. Pick the way you want to chat and start when you are ready.
          </p>
          <div className="chat-choice-grid">
            <Link className="chat-choice-card video-choice" to="/video">
              <span className="choice-icon"><VideoIcon /></span>
              <span className="choice-content">
                <span className="choice-eyebrow">FACE TO FACE</span>
                <strong>Random video chat</strong>
                <span className="choice-description">Start a random video call and see who you meet.</span>
                <span className="choice-link">Try video chat <span aria-hidden="true">↗</span></span>
              </span>
              <span className="choice-decoration video-decoration" aria-hidden="true" />
            </Link>
            <Link className="chat-choice-card text-choice" to="/text">
              <span className="choice-icon"><TextIcon /></span>
              <span className="choice-content">
                <span className="choice-eyebrow">START WITH A MESSAGE</span>
                <strong>Free stranger chat</strong>
                <span className="choice-description">Talk to strangers online without switching on your camera.</span>
                <span className="choice-link">Try text chat <span aria-hidden="true">↗</span></span>
              </span>
              <span className="choice-decoration text-decoration" aria-hidden="true" />
            </Link>
          </div>
          <p className="home-safety"><span aria-hidden="true">✦</span> 18+ only. No profile to set up. Be kind, protect your privacy, and leave whenever you like.</p>
        </section>

        <AdSenseSlot />

        <section className="home-info-section" aria-labelledby="meet-people-title">
          <div className="home-section-heading">
            <span className="home-section-kicker">TWO WAYS TO CONNECT</span>
            <h2 id="meet-people-title">Meet new people by video or text</h2>
            <p>
              Some days you want to see a friendly face; other days, a few lines of chat feel
              easier. OmegleFriends gives you both options, so you can choose what feels comfortable.
            </p>
          </div>
          <div className="home-info-grid">
            <article>
              <h3>Random video calling, on your terms</h3>
              <p>
                Start a video search when you are ready. Your browser asks for camera and microphone
                access together, and you can stop the search or leave a conversation at any time.
              </p>
              <Link to="/video">Go to random video chat <span aria-hidden="true">→</span></Link>
            </article>
            <article>
              <h3>Talk to strangers online with text</h3>
              <p>
                Prefer to keep your camera off? Text chat lets you say hello first and decide how
                much you want to share as the conversation unfolds.
              </p>
              <Link to="/text">Open free text chat <span aria-hidden="true">→</span></Link>
            </article>
          </div>
        </section>

        <section className="home-how-section" id="how-it-works" aria-labelledby="how-title">
          <div className="home-how-copy">
            <span className="home-section-kicker">A SIMPLE START</span>
            <h2 id="how-title">How to talk to strangers online</h2>
            <ol>
              <li><strong>Choose a format.</strong> Pick video chat or text chat from the home page.</li>
              <li><strong>Start the search.</strong> OmegleFriends looks for someone in the same chat queue.</li>
              <li><strong>Say hello—or move on.</strong> Keep chatting, stop the conversation, or look for another person.</li>
            </ol>
            <p>You do not need to create a profile before your first conversation.</p>
          </div>
          <img
            className="home-illustration"
            src="/conversation-illustration.svg"
            alt="Illustration of two people greeting each other in a video chat"
            width="520"
            height="340"
            loading="lazy"
          />
        </section>

        <section className="home-safety-section" aria-labelledby="privacy-title">
          <span className="home-section-kicker">A QUICK NOTE BEFORE YOU CHAT</span>
          <h2 id="privacy-title">Keep the conversation comfortable</h2>
          <p>
            A stranger is still a stranger, even when the chat feels friendly. Avoid sharing your
            address, phone number, passwords, financial details, or anything you would not want
            repeated. If a conversation is not for you, use Stop and move on.
          </p>
          <p>
            The app does not save chat messages, audio, or video. Optional connection tracking is
            separate from using chat and can be turned off in the chat page’s privacy controls.
          </p>
        </section>

        <section className="home-faq-section" id="faq" aria-labelledby="faq-title">
          <div className="home-section-heading">
            <span className="home-section-kicker">GOOD TO KNOW</span>
            <h2 id="faq-title">Free stranger chat: common questions</h2>
          </div>
          <div className="home-faq-list">
            {faqs.map(({ question, answer }) => (
              <details key={question}>
                <summary><h3>{question}</h3><span aria-hidden="true">+</span></summary>
                <p>{answer}</p>
              </details>
            ))}
          </div>
        </section>

        <footer className="home-footer">
          <Link to="/" aria-label="OmegleFriends.com homepage">OmegleFriends.com</Link>
          <nav aria-label="Helpful links">
            <Link to="/video">Random video chat</Link>
            <Link to="/community-guidelines">Community Guidelines</Link>
            <Link to="/terms">Terms &amp; Conditions</Link>
            <Link to="/privacy">Cookie &amp; Privacy Policy</Link>
            <a href="#how-it-works" onClick={(event) => scrollToSection(event, 'how-it-works')}>
              How it works
            </a>
            <a href="#faq" onClick={(event) => scrollToSection(event, 'faq')}>FAQs</a>
          </nav>
          <span>Meet someone new. Keep your personal details to yourself.</span>
        </footer>
      </main>
    </AppShell>
  );
}
