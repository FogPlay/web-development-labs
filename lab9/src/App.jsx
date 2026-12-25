import { useEffect, useMemo, useState } from 'react';
import { useTodos } from './context/TodoContext.jsx';
import { useDebounce } from './hooks/useDebounce.js';
import { searchTodos } from './api/todosApi.js';
import TodoForm from './components/TodoForm.jsx';
import TodoSearch from './components/TodoSearch.jsx';
import TodoFilters from './components/TodoFilters.jsx';
import TodoList from './components/TodoList.jsx';
import './App.css';

// Доп. задание 3: история поиска хранится в localStorage
const HISTORY_KEY = 'searchHistory';
const HISTORY_LIMIT = 5;

function loadHistory() {
  try {
    const parsed = JSON.parse(localStorage.getItem(HISTORY_KEY));
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function App() {
  const { todos, addTodo, toggleTodo, deleteTodo, editTodo, clearCompleted } = useTodos();
  const [filter, setFilter] = useState('all');

  // Шаг 5. Два состояния поиска: searchQuery меняется мгновенно (отзывчивый input),
  // а запрос к API запускается только по debouncedQuery
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState(null);
  const [isSearching, setIsSearching] = useState(false);
  const [searchError, setSearchError] = useState('');
  const [history, setHistory] = useState(loadHistory);

  // trim() до debounce: пробелы в конце строки не вызывают лишний запрос
  const trimmedQuery = searchQuery.trim();
  const debouncedQuery = useDebounce(trimmedQuery, 300);

  // Эффект синхронизирует UI с внешней системой (API поиска), поэтому
  // сброс состояний внутри него — осознанный паттерн из методички
  useEffect(() => {
    if (!debouncedQuery) {
      // eslint-disable-next-line react/set-state-in-effect
      setSearchResults(null);
      setIsSearching(false);
      setSearchError('');
      return undefined;
    }

    const controller = new AbortController();
    setIsSearching(true);
    setSearchError('');

    searchTodos(debouncedQuery, { signal: controller.signal })
      .then((matched) => {
        setSearchResults(matched);
        setIsSearching(false);
        // Доп. задание 3: новый запрос — в начало, без повторов, не больше 5
        setHistory((prev) =>
          [debouncedQuery, ...prev.filter((item) => item !== debouncedQuery)].slice(0, HISTORY_LIMIT)
        );
      })
      .catch((err) => {
        // Отменённый (устаревший) запрос просто игнорируем
        if (err.name === 'AbortError') return;
        setSearchError(err.message || 'Не удалось выполнить поиск задач');
        setIsSearching(false);
      });
    // isSearching сбрасываем в then/catch, а не в .finally():
    // finally отменённого запроса выключил бы индикатор, пока идёт новый

    // Cleanup: при смене debouncedQuery старый запрос отменяется
    return () => controller.abort();
  }, [debouncedQuery]);

  // Сохраняем историю поиска
  useEffect(() => {
    localStorage.setItem(HISTORY_KEY, JSON.stringify(history));
  }, [history]);

  const isSearchActive = Boolean(trimmedQuery) && Boolean(debouncedQuery);

  // Синхронизация результатов с актуальным todos по id через Map:
  // отметка, правка или удаление задачи во время поиска видны сразу,
  // без повторного запроса к API
  const visibleBaseTodos = useMemo(() => {
    if (!isSearchActive || searchResults === null) return todos;
    const todosById = new Map(todos.map((todo) => [todo.id, todo]));
    return searchResults.map((item) => todosById.get(item.id)).filter(Boolean);
  }, [isSearchActive, searchResults, todos]);

  // Фильтр «Все / Активные / Выполненные» применяется поверх результатов поиска
  const filteredTodos = visibleBaseTodos.filter((todo) => {
    if (filter === 'active') return !todo.completed;
    if (filter === 'completed') return todo.completed;
    return true;
  });

  const activeCount = todos.filter((t) => !t.completed).length;
  const completedCount = todos.length - activeCount;

  return (
    <div className="app">
      <h1 className="app-title">ToDo-лист</h1>
      <p className="app-subtitle">Валидация формы и поиск с debounce</p>

      <div className="card">
        <TodoForm onAdd={addTodo} />

        <TodoSearch
          value={searchQuery}
          onChange={setSearchQuery}
          isSearching={isSearching}
          history={history}
          onPickHistory={setSearchQuery}
          onClearHistory={() => setHistory([])}
        />

        <TodoFilters
          filter={filter}
          onChange={setFilter}
          activeCount={activeCount}
          completedCount={completedCount}
          onClearCompleted={clearCompleted}
          isSearchActive={isSearchActive}
          foundCount={visibleBaseTodos.length}
          totalCount={todos.length}
        />

        <TodoList
          todos={filteredTodos}
          totalCount={todos.length}
          filter={filter}
          onToggle={toggleTodo}
          onDelete={deleteTodo}
          onEdit={editTodo}
          searchError={searchError}
          isSearchActive={isSearchActive}
          highlight={isSearchActive ? debouncedQuery : ''}
        />
      </div>
    </div>
  );
}

export default App;
