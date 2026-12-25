// Шаг 4. Асинхронный mock-API поиска задач.
// Работает как настоящий сервер: отвечает с задержкой и поддерживает AbortSignal
// (тот же контракт, что у fetch(url, { signal })).
const STORAGE_KEY = 'todos';
const MOCK_DELAY_MS = 250;

// Читает массив задач из localStorage с защитой от битого JSON
function readStoredTodos() {
  try {
    const parsed = JSON.parse(localStorage.getItem(STORAGE_KEY));
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function createAbortError() {
  return new DOMException('Поиск отменён', 'AbortError');
}

export function searchTodos(query, { signal } = {}) {
  const normalized = query.trim().toLowerCase();

  return new Promise((resolve, reject) => {
    if (signal?.aborted) return reject(createAbortError());

    // По логам в DevTools видно, что при быстром вводе уходит ровно 1 запрос
    console.info(`[API] searchTodos("${normalized}")`);

    // При отмене очищаем таймер и отклоняем Promise с AbortError
    const onAbort = () => {
      clearTimeout(timerId);
      reject(createAbortError());
    };

    const timerId = setTimeout(() => {
      signal?.removeEventListener('abort', onAbort);
      const todos = readStoredTodos();
      const matched = normalized
        ? todos.filter((todo) => todo.text.toLowerCase().includes(normalized))
        : todos;
      resolve(matched);
    }, MOCK_DELAY_MS);

    signal?.addEventListener('abort', onAbort, { once: true });
  });
}
