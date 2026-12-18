import { useEffect, useState } from 'react';

// Возвращает value, но только после delay мс «тишины».
// Каждое новое значение сбрасывает предыдущий таймер (clearTimeout в cleanup),
// поэтому при быстром наборе запрос уходит один раз — после паузы.
export function useDebounce(value, delay = 300) {
  const [debouncedValue, setDebouncedValue] = useState(value);

  useEffect(() => {
    const timerId = setTimeout(() => setDebouncedValue(value), delay);
    return () => clearTimeout(timerId);
  }, [value, delay]);

  return debouncedValue;
}
