import { Link, useLocation } from 'react-router-dom';
import AppShell from '../components/layout/AppShell.jsx';
import '../assets/css/legal.css';

const LEGAL_PAGES = {
  community: {
    title: 'Community Guidelines',
    intro: 'A good conversation depends on both people feeling safe and respected. These rules apply to every text and video chat on OmegleFriends.',
    sections: [
      {
        heading: 'Adults only',
        paragraphs: [
          'You must be at least 18 years old to use chat. The age prompt is a self-declaration, not an identity or age-verification process.',
          'Do not use the service if you are under 18, and do not encourage a minor to use it.',
        ],
      },
      {
        heading: 'Treat people with respect',
        paragraphs: [
          'Do not harass, threaten, intimidate, stalk, or target someone with hateful or discriminatory conduct. Respect a person’s boundaries and end the conversation when they ask you to stop.',
          'Do not use chat to scam, impersonate someone, send spam, distribute malicious links, or solicit money, passwords, or sensitive personal details.',
        ],
      },
      {
        heading: 'Keep private information private',
        paragraphs: [
          'Do not post your own or another person’s home address, phone number, financial information, account credentials, or other details that could identify or endanger someone.',
          'Do not record, capture, or share another person’s messages, audio, or video without their permission. The app does not store conversations, but people may still make recordings outside the service.',
        ],
      },
      {
        heading: 'Use the service lawfully',
        paragraphs: [
          'Do not use OmegleFriends to arrange or promote illegal activity, exploit another person, or interfere with the service or another user’s ability to use it.',
          'If a conversation makes you uncomfortable, use Stop to leave. The service is not an emergency service and does not provide real-time monitoring or an in-chat reporting feature.',
        ],
      },
      {
        heading: 'Enforcement and updates',
        paragraphs: [
          'We may change or suspend the service and may restrict access when we identify misuse. We cannot guarantee that every conversation will be safe or that every violation will be detected.',
          'These guidelines may be updated as the service changes. Continued use after an update means you accept the updated guidelines.',
        ],
      },
    ],
  },
  terms: {
    title: 'Terms & Conditions',
    intro: 'These terms explain the basic conditions for using OmegleFriends. By entering chat, you agree to follow them and the Community Guidelines.',
    sections: [
      {
        heading: 'Age and eligibility',
        paragraphs: [
          'OmegleFriends chat is for people aged 18 and older. By confirming the age prompt, you represent that you are at least 18. The prompt is self-attestation only; we do not verify identity or age.',
        ],
      },
      {
        heading: 'The service',
        paragraphs: [
          'OmegleFriends provides guest access to randomly matched text or video conversations. A guest session does not require a profile. The service may change, become unavailable, or end without notice.',
          'Video chat requires a compatible device, a secure browser connection, and your permission to use the camera and microphone. You can choose text chat instead.',
        ],
      },
      {
        heading: 'Your responsibilities',
        paragraphs: [
          'You are responsible for what you say, share, and do in a conversation. Follow the Community Guidelines and applicable law. Do not use the service to harass, threaten, exploit, defraud, or harm another person.',
          'You decide whether to continue a conversation. Do not rely on a stranger’s identity, statements, or promises, and do not share information you would not want them to keep.',
        ],
      },
      {
        heading: 'Conversations and privacy',
        paragraphs: [
          'Messages are relayed to the person you are matched with; the app does not save message content, audio, or video. Video and audio are exchanged using browser-based WebRTC. See the Cookie & Privacy Policy for guest-session storage and optional activity tracking.',
          'Do not record or distribute another person’s conversation without their consent. The service cannot control recordings made outside the app.',
        ],
      },
      {
        heading: 'No guarantee of matches or safety',
        paragraphs: [
          'A random chat connects you with another user, not a verified identity. We do not guarantee a particular match, uninterrupted availability, or that another user will follow these terms.',
          'Use Stop to leave a conversation at any time. OmegleFriends is not an emergency or crisis-response service.',
        ],
      },
      {
        heading: 'Changes and legal details',
        paragraphs: [
          'We may revise these terms or discontinue features. Updated terms will be posted on this page with a revised effective date.',
          'The service is operated under the name OmegleFriends. For privacy or safety questions, contact info@omeglefriends.com. Nothing in these terms limits rights that cannot be limited under applicable law.',
        ],
      },
    ],
  },
  privacy: {
    title: 'Cookie & Privacy Policy',
    intro: 'This policy describes information used to run and protect guest chat, optional activity tracking controls, and the browser storage and third-party tags used by the site.',
    sections: [
      {
        heading: 'Guest sessions and browser storage',
        paragraphs: [
          'The app creates a random guest identifier and a short-lived session token so it can authenticate chat and configuration requests. These values are kept in your browser’s sessionStorage and are not account credentials.',
          'The 18+ confirmation is also kept in sessionStorage for the current browser tab. It is a self-declaration only and is not stored as verified age information on our servers.',
        ],
      },
      {
        heading: 'Messages, audio, and video',
        paragraphs: [
          'Chat messages are relayed to your matched participant and are not stored by the app. Audio and video are exchanged between browsers using WebRTC; the app does not record or store the media.',
          'Your browser requests camera and microphone access only when you choose to start video chat. You can deny permission or use text chat instead.',
        ],
      },
      {
        heading: 'Security IP logging',
        paragraphs: [
          'For security and operational necessity—including fraud, spam, bot and abuse prevention, suspicious activity monitoring, session security, and protection of the service and its users—the server processes the direct network IP address for each guest socket session independently of optional activity tracking. The encrypted IP is associated with the guest and session identifiers and connection/last-seen timestamps, and is retained for no more than 90 days before automatic deletion. Authorized administrators may access it for these purposes. Approximate IP geolocation may be derived using a locally hosted GeoIP database; it is not an exact address and the service does not request device location.',
        ],
      },
      {
        heading: 'Optional activity tracking',
        paragraphs: [
          'Chat works without optional activity tracking. If tracking is available on the server, you can turn it on in Privacy controls. When enabled, the service may additionally record connection times, chat type and duration, guest or participant identifiers, approximate location metadata, and broad browser, operating-system, and device categories. Optional identifiable tracking records are retained for up to 30 days. Conversation metadata may be retained for up to 90 days.',
          'You can turn optional tracking off in Privacy controls; revoking consent deletes its identifiable analytics records. It does not delete the separate security IP history described above, which has a maximum 90-day retention. The tracking setting does not control third-party tags loaded through Google Tag Manager.',
        ],
      },
      {
        heading: 'Cookies and Google Tag Manager',
        paragraphs: [
          'The site loads Google Tag Manager container GTM-K8JC2HFM. Google Analytics 4 measurement ID G-7Y38T7M7DC has been observed sending events. Other tags currently published in the container have not been verified, so the complete list of third-party providers and their use of cookies or similar storage still needs review.',
          'The guest session and age confirmation described above use sessionStorage, not cookies. If you use the separate administrator area, authentication may use an HTTP-only session cookie.',
          'You can manage or clear browser storage and cookies in your browser settings. Blocking storage may prevent some site features from working.',
        ],
      },
      {
        heading: 'Service providers and disclosure',
        paragraphs: [
          'The service processes information through its hosting, API, database, and real-time connection infrastructure to operate chat and, if enabled, activity tracking. Technical infrastructure may process connection data needed to deliver and protect the service.',
          'Information may also be disclosed when required by law or when reasonably necessary to protect the service or another person. Google Analytics 4 is currently confirmed; any additional third-party tags and applicable transfer details have not yet been verified.',
        ],
      },
      {
        heading: 'Your choices and requests',
        paragraphs: [
          'Use the in-app Privacy controls to view tracking availability, grant or revoke optional tracking consent, and delete optional identifiable analytics records by turning tracking off. Security IP history is separate and retained for up to 90 days. You can also close the browser tab to clear sessionStorage.',
          'For privacy requests or safety concerns, contact info@omeglefriends.com. The operator’s registered legal identity and governing jurisdiction have not been confirmed and should be verified before treating this policy as final.',
        ],
      },
      {
        heading: 'Changes to this policy',
        paragraphs: [
          'We may update this policy when the service or its data practices change. The effective date should be updated whenever a material change is made.',
        ],
      },
    ],
  },
};

const LEGAL_LINKS = [
  { to: '/community-guidelines', label: 'Community Guidelines' },
  { to: '/terms', label: 'Terms & Conditions' },
  { to: '/privacy', label: 'Cookie & Privacy Policy' },
];

export default function LegalPage({ documentKey }) {
  const page = LEGAL_PAGES[documentKey];
  const { pathname } = useLocation();

  return (
    <AppShell className="legal-shell">
      <main className="legal-page">
        <Link className="legal-back-link" to="/">← OmegleFriends.com home</Link>
        <div className="legal-draft-notice" role="note">
          Draft: the operator’s registered legal identity and governing
          jurisdiction, along with the complete active tag list, still need
          verification before this can be treated as a final legal policy.
        </div>
        <span className="legal-kicker">OMEGLEFRIENDS.COM · EFFECTIVE 31 DECEMBER 2026</span>
        <h1>{page.title}</h1>
        <p className="legal-intro">{page.intro}</p>
        {page.sections.map((section) => (
          <section className="legal-section" key={section.heading}>
            <h2>{section.heading}</h2>
            {section.paragraphs.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
          </section>
        ))}
        <section className="legal-operator-placeholder">
          <h2>Operator and contact</h2>
          <p>Service operator: OmegleFriends.</p>
          <p>Privacy and safety contact: <a href="mailto:info@omeglefriends.com">info@omeglefriends.com</a></p>
        </section>
        <nav className="legal-related-links" aria-label="Related legal pages">
          {LEGAL_LINKS.filter((link) => link.to !== pathname).map((link) => (
            <Link key={link.to} to={link.to}>{link.label}</Link>
          ))}
        </nav>
      </main>
    </AppShell>
  );
}
