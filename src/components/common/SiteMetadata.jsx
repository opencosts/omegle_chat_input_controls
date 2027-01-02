import { useEffect, useRef } from 'react';
import { useLocation } from 'react-router-dom';
import { trackPageView } from '../../services/analytics.js';

const SITE_ORIGIN = 'https://omeglefriends.com';
const ROUTE_METADATA = {
  '/': {
    title: 'Omegle Alternative | Random Video Chat | OmegleFriends',
    description: 'Looking for an Omegle alternative? Talk to strangers online with free random video chat or text. Meet new people online and make friends—no profile needed.',
    keywords: 'Omegle alternative, talk to strangers online, random video chat, meet new people online, stranger chat online, free online video chat, make friends online',
    robots: 'index,follow',
  },
  '/video': {
    title: 'Free Online Video Chat | Random Video Chat | OmegleFriends',
    description: 'Meet new people online with free online video chat on OmegleFriends. Start a random video chat when ready; camera and microphone access are requested only then.',
    keywords: 'Omegle alternative, random video chat, free online video chat, meet new people online, make friends online',
    robots: 'index,follow',
  },
  '/text': {
    title: 'Talk to Strangers Online | Stranger Chat | OmegleFriends',
    description: 'Use OmegleFriends for stranger chat online: talk to strangers online by text, meet new people, and make friends online at your own pace—no camera needed.',
    keywords: 'Omegle alternative, talk to strangers online, stranger chat online, meet new people online, make friends online',
    robots: 'index,follow',
  },
  '/community-guidelines': {
    title: 'Community Guidelines | OmegleFriends.com',
    description: 'Read the 18+ safety and conduct rules for respectful text and video conversations on OmegleFriends.',
    robots: 'noindex,follow',
  },
  '/terms': {
    title: 'Terms & Conditions | OmegleFriends.com',
    description: 'Review the terms for using OmegleFriends guest text and video chat, including its 18+ access requirement.',
    robots: 'noindex,follow',
  },
  '/privacy': {
    title: 'Cookie & Privacy Policy | OmegleFriends.com',
    description: 'Learn how guest sessions, optional activity tracking, browser storage, and third-party tags work on OmegleFriends.',
    robots: 'noindex,follow',
  },
};

function setMeta(attribute, key, content) {
  let element = document.head.querySelector(`meta[${attribute}="${key}"]`);
  if (!element) {
    element = document.createElement('meta');
    element.setAttribute(attribute, key);
    document.head.appendChild(element);
  }
  element.setAttribute('content', content);
}

function setCanonical(url) {
  let element = document.head.querySelector('link[rel="canonical"]');
  if (!element) {
    element = document.createElement('link');
    element.rel = 'canonical';
    document.head.appendChild(element);
  }
  element.href = url;
}

export default function SiteMetadata() {
  const { pathname } = useLocation();
  const lastPageViewPath = useRef('');

  useEffect(() => {
    const isAdmin = pathname.startsWith('/admin');
    const page = ROUTE_METADATA[pathname] || ROUTE_METADATA['/'];
    const title = isAdmin ? 'Admin Console | OmegleFriends.com' : page.title;
    const description = isAdmin
      ? 'Administrator console for OmegleFriends.com.'
      : page.description;
    const keywords = isAdmin ? '' : page.keywords || '';
    const robots = isAdmin ? 'noindex,nofollow' : page.robots;
    const canonical = `${SITE_ORIGIN}${isAdmin ? '/admin' : pathname}`;

    document.title = title;
    setMeta('name', 'description', description);
    setMeta('name', 'keywords', keywords);
    setMeta('name', 'robots', robots);
    setMeta('property', 'og:title', title);
    setMeta('property', 'og:description', description);
    setMeta('property', 'og:url', canonical);
    setMeta('name', 'twitter:title', title);
    setMeta('name', 'twitter:description', description);
    setCanonical(canonical);

    if (pathname !== '/') {
      document.getElementById('homepage-faq-schema')?.remove();
    }
    if (lastPageViewPath.current !== pathname) {
      trackPageView(pathname, title);
      lastPageViewPath.current = pathname;
    }
  }, [pathname]);

  return null;
}
