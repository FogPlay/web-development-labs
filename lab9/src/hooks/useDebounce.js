import { useEffect, useState } from 'react';

// Шаг 3. Переиспользуемый хук: возвращает value только после паузы delay мс.
export function useDebounce(value, delay = 300) {
  const [debouncedValue, setDebouncedValue] = useState(value);

  useEffect(() => {
    const timerId = setTimeout(() => {
      setDebouncedValue(value);
    }, delay);

    // Cleanup: при новом value React сначала уничтожает старый таймер,
    // поэтому каждое нажатие клавиши перезапускает отсчёт 300 мс
    return () => clearTimeout(timerId);
  }, [value, delay]);

  return debouncedValue;
}
