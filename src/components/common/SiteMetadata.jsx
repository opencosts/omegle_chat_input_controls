import { useEffect, useRef } from 'react';
import { useLocation } from 'react-router-dom';
import { trackPageView } from '../../services/analytics.js';

const SITE_ORIGIN = 'https://omeglefriends.com';
const ROUTE_METADATA = {
  '/': {
    title: 'OmegleFriends.com | Random Video Chat & Free Stranger Chat',
    description: 'Meet new people with free random video chat or text. Talk to strangers online in a spontaneous conversation—no profile or long setup needed.',
    robots: 'index,follow',
  },
  '/video': {
    title: 'Random Video Chat | OmegleFriends.com',
    description: 'Start a random video call with someone new on OmegleFriends.com. Camera and microphone are requested together when you choose to begin.',
    robots: 'index,follow',
  },
  '/text': {
    title: 'Free Stranger Text Chat | OmegleFriends.com',
    description: 'Talk to strangers online without turning on your camera. Start a free text chat and meet someone new at your own pace.',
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
    const robots = isAdmin ? 'noindex,nofollow' : page.robots;
    const canonical = `${SITE_ORIGIN}${isAdmin ? '/admin' : pathname}`;

    document.title = title;
    setMeta('name', 'description', description);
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
