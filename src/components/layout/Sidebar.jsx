import { useState } from 'react';
import Footer from './Footer.jsx';

export default function Sidebar({ mode, onModeChange }) {
  const [interestInput, setInterestInput] = useState('');
  const [interests, setInterests] = useState(['Music', 'Travel']);

  function addInterest() {
    const interest = interestInput.trim();
    if (!interest) return;

    setInterests((current) => [...current, interest]);
    setInterestInput('');
  }

  function removeInterest(indexToRemove) {
    setInterests((current) => current.filter((_, index) => index !== indexToRemove));
  }

  return (
    <aside className="side-panel">
      <div className="eyebrow">YOUR SPACE</div>
      <h1>Meet someone<br /><span>new.</span></h1>
      <p className="intro">Real conversations start with a simple hello.</p>

      <div className="mode-switch" role="tablist" aria-label="Chat mode">
        <button
          className={`mode${mode === 'video' ? ' active' : ''}`}
          type="button"
          data-mode="video"
          role="tab"
          aria-selected={mode === 'video'}
          onClick={() => onModeChange('video')}
        >
          <span>▣</span> Video
        </button>
        <button
          className={`mode${mode === 'text' ? ' active' : ''}`}
          type="button"
          data-mode="text"
          role="tab"
          aria-selected={mode === 'text'}
          onClick={() => onModeChange('text')}
        >
          <span>☷</span> Text chat
        </button>
      </div>

      <div className="preferences">
        <div className="section-label">YOUR PREFERENCES</div>
        <label className="field-label" htmlFor="interest">I'm interested in</label>
        <div className="select-wrap">
          <select id="interest" defaultValue="Everyone">
            <option>Everyone</option>
            <option>Making friends</option>
            <option>Learning languages</option>
            <option>Talking about music</option>
          </select>
          <span>⌄</span>
        </div>
        <label className="field-label" htmlFor="tags">Add an interest <small>optional</small></label>
        <div className="interest-input">
          <input
            id="tags"
            type="text"
            placeholder="e.g. movies, travel..."
            value={interestInput}
            onChange={(event) => setInterestInput(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === 'Enter') addInterest();
            }}
          />
          <button type="button" aria-label="Add interest" onClick={addInterest}>+</button>
        </div>
        <div className="tags" id="tagsList">
          {interests.map((interest, index) => (
            <span className="tag" key={`${interest}-${index}`}>
              {interest}
              <button
                type="button"
                aria-label={`Remove ${interest}`}
                onClick={() => removeInterest(index)}
              >
                ×
              </button>
            </span>
          ))}
        </div>
      </div>

      <div className="safety-note">
        <span className="shield">✓</span>
        <div><strong>Stay safe, stay kind</strong><p>Never share personal information with strangers.</p></div>
      </div>
      <Footer />
    </aside>
  );
}
