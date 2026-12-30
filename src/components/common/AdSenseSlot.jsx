import { useEffect, useRef } from 'react';
import { isAdSenseConfigured } from '../../services/adsense.js';

const ADSENSE_CLIENT = import.meta.env?.VITE_ADSENSE_CLIENT || '';
const ADSENSE_APPROVED = import.meta.env?.VITE_ADSENSE_APPROVED === 'true';
const HOME_AD_SLOT = import.meta.env?.VITE_ADSENSE_HOME_SLOT || '';

export default function AdSenseSlot({ slot = HOME_AD_SLOT }) {
  const initialized = useRef(false);
  const enabled = isAdSenseConfigured({
    approved: ADSENSE_APPROVED,
    client: ADSENSE_CLIENT,
    slot,
  });

  useEffect(() => {
    if (!enabled || initialized.current) return;
    initialized.current = true;
    window.adsbygoogle = window.adsbygoogle || [];

    if (!document.getElementById('omeglefriends-adsense-script')) {
      const script = document.createElement('script');
      script.id = 'omeglefriends-adsense-script';
      script.async = true;
      script.crossOrigin = 'anonymous';
      script.src = `https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${ADSENSE_CLIENT}`;
      document.head.appendChild(script);
    }
    window.adsbygoogle.push({});
  }, [enabled]);

  if (!enabled) return null;
  return (
    <aside className="home-ad-slot" aria-label="Advertisement">
      <ins
        className="adsbygoogle"
        style={{ display: 'block' }}
        data-ad-client={ADSENSE_CLIENT}
        data-ad-slot={slot}
        data-ad-format="auto"
        data-full-width-responsive="true"
      />
    </aside>
  );
}
