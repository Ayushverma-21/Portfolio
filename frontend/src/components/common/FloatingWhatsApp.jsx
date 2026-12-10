import { useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { contactConfig } from '../../config/contact.js';
import WhatsAppButton from './WhatsAppButton.jsx';

/** Optional bottom-right launcher with collision avoidance; off by default. */
export default function FloatingWhatsApp() {
  const enabled = contactConfig.floatingWhatsAppEnabled;
  const location = useLocation();
  const [footerVisible, setFooterVisible] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    if (!enabled) return undefined;

    let cancelled = false;
    const syncMenuOpen = () => {
      if (!cancelled) setMenuOpen(document.body.style.overflow === 'hidden');
    };

    syncMenuOpen();
    const menuObserver = new MutationObserver(syncMenuOpen);
    menuObserver.observe(document.body, { attributes: true, attributeFilter: ['style'] });

    return () => {
      cancelled = true;
      menuObserver.disconnect();
    };
  }, [enabled]);

  useEffect(() => {
    if (!enabled) return undefined;

    let observer;
    setFooterVisible(false);

    const footer = document.querySelector('footer');
    if (footer && typeof IntersectionObserver !== 'undefined') {
      observer = new IntersectionObserver(
        ([entry]) => setFooterVisible(Boolean(entry?.isIntersecting)),
        { threshold: 0 },
      );
      observer.observe(footer);
    }

    return () => observer?.disconnect();
  }, [enabled, location.key]);

  if (!enabled || footerVisible || menuOpen) return null;

  return (
    <WhatsAppButton
      variant="floating"
      className="fixed bottom-[max(1.25rem,env(safe-area-inset-bottom))] right-[max(1.25rem,env(safe-area-inset-right))] z-[110]"
    />
  );
}
