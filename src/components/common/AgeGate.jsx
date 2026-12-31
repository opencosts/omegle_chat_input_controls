import { useState } from 'react';
import { Link } from 'react-router-dom';
import '../../assets/css/legal.css';

const AGE_CONFIRMATION_KEY = 'omeglefriendsAgeConfirmed18';

export default function AgeGate({ children }) {
  const [confirmed, setConfirmed] = useState(
    () => window.sessionStorage.getItem(AGE_CONFIRMATION_KEY) === 'true',
  );
  const [isAdult, setIsAdult] = useState(false);

  if (confirmed) return children;

  function continueToChat() {
    window.sessionStorage.setItem(AGE_CONFIRMATION_KEY, 'true');
    setConfirmed(true);
  }

  return (
    <main className="age-gate">
      <section className="age-gate-card" aria-labelledby="age-gate-title">
        <Link className="legal-brand" to="/">OmegleFriends.com</Link>
        <span className="legal-kicker">ADULTS ONLY</span>
        <h1 id="age-gate-title">You must be 18 or older to chat</h1>
        <p>
          OmegleFriends is intended only for adults. Confirming your age is a
          self-declaration; we do not verify your identity or date of birth.
        </p>
        <label className="age-confirmation">
          <input
            type="checkbox"
            checked={isAdult}
            onChange={(event) => setIsAdult(event.target.checked)}
          />
          <span>I confirm that I am at least 18 years old.</span>
        </label>
        <button
          className="age-continue"
          type="button"
          disabled={!isAdult}
          onClick={continueToChat}
        >
          Continue to chat
        </button>
        <p className="age-gate-links">
          Read our <Link to="/community-guidelines">Community Guidelines</Link>,{' '}
          <Link to="/terms">Terms &amp; Conditions</Link>, and{' '}
          <Link to="/privacy">Cookie &amp; Privacy Policy</Link>.
        </p>
        <Link className="age-leave" to="/">I am under 18 — leave chat</Link>
      </section>
    </main>
  );
}
