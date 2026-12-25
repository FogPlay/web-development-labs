import { useCallback, useEffect, useState } from 'react';

// Универсальный хук асинхронной загрузки с AbortController.
// loader(signal) — функция запроса из src/api/. deps — когда перезагружать.
// Состояния: loading → success | error. Пока первого ответа нет, data = null (idle).
export function useAsync(loader, deps) {
  const [attempt, setAttempt] = useState(0);
  // Ключ текущего запроса: если ответ пришёл по другому ключу — он устарел
  const requestKey = JSON.stringify([...deps, attempt]);
  const [result, setResult] = useState({ key: null, data: null, error: null });

  useEffect(() => {
    const controller = new AbortController();

    loader(controller.signal)
      .then((data) => setResult({ key: requestKey, data, error: null }))
      .catch((error) => {
        // Отменённый запрос — не ошибка: его ответ просто никому не нужен
        if (error.name === 'AbortError') return;
        setResult({ key: requestKey, data: null, error });
      });

    // cleanup: при смене deps или уходе со страницы прошлый запрос отменяется
    return () => controller.abort();
    // loader пересоздаётся на каждом рендере, поэтому следим только за ключом
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [requestKey]);

  // Статус вычисляется, а не хранится: ответ по старому ключу = идёт загрузка
  let status = 'success';
  if (result.key !== requestKey) status = 'loading';
  else if (result.error) status = 'error';

  // Кнопка «Повторить» в ErrorState
  const retry = useCallback(() => setAttempt((n) => n + 1), []);

  // Во время повторной загрузки отдаём прошлые данные (список не «мигает»)
  return { status, data: result.data, error: status === 'error' ? result.error : null, retry };
}
