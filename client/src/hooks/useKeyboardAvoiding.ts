import { useEffect, useRef } from 'react';

export function useKeyboardAvoiding<T extends HTMLElement>() {
  const ref = useRef<T | null>(null);
  const initialPositionRef = useRef<number>(0);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    const handleFocus = () => {
      initialPositionRef.current = window.scrollY;
      setTimeout(() => {
        const rect = el!.getBoundingClientRect();
        const bottom = rect.bottom + 20;
        const viewportHeight = window.innerHeight;
        if (bottom > viewportHeight) {
          const scrollAmount = bottom - viewportHeight;
          window.scrollBy({ top: scrollAmount, behavior: 'smooth' });
        }
      }, 300);
    };

    const handleBlur = () => {
      setTimeout(() => {
        window.scrollTo({ top: initialPositionRef.current, behavior: 'smooth' });
      }, 100);
    };

    const inputs = el.querySelectorAll<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>(
      'input, textarea, select',
    );

    inputs.forEach((input) => {
      input.addEventListener('focus', handleFocus);
      input.addEventListener('blur', handleBlur);
    });

    return () => {
      inputs.forEach((input) => {
        input.removeEventListener('focus', handleFocus);
        input.removeEventListener('blur', handleBlur);
      });
    };
  }, []);

  return ref;
}
