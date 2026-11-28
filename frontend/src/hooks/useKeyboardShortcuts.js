import { useEffect, useRef } from 'react';

export const useKeyboardShortcuts = (shortcuts) => {
  const shortcutsRef = useRef(shortcuts);

  useEffect(() => {
    shortcutsRef.current = shortcuts;
  }, [shortcuts]);

  useEffect(() => {
    const handleKeyDown = (e) => {
      const target = e.target;
      const isEditable =
        target.tagName === 'INPUT' ||
        target.tagName === 'TEXTAREA' ||
        target.tagName === 'SELECT' ||
        target.isContentEditable;

      const isMac = navigator.platform.toUpperCase().indexOf('MAC') >= 0;
      const cmdOrCtrl = isMac ? e.metaKey : e.ctrlKey;

      Object.entries(shortcutsRef.current).forEach(([key, callback]) => {
        if (key.includes('+')) {
          const [modifier, actualKey] = key.split('+');
          if (modifier === 'cmd' && cmdOrCtrl && e.key.toLowerCase() === actualKey.toLowerCase()) {
            e.preventDefault();
            callback();
          }
        } else if (!isEditable && !e.ctrlKey && !e.metaKey && !e.altKey && e.key.toLowerCase() === key.toLowerCase()) {
          callback();
        }
      });
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);
};
