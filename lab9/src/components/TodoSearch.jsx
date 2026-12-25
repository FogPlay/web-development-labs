import { useRef } from 'react';

// Шаг 5. Поле поиска с индикатором загрузки и кнопкой «Очистить»
function TodoSearch({ value, onChange, isSearching, history, onPickHistory, onClearHistory }) {
  const inputRef = useRef(null);

  const handleClear = () => {
    onChange('');
    // Доп. задание 2: после очистки возвращаем фокус в поле поиска
    inputRef.current?.focus();
  };

  // Доп. задание 2: Escape сбрасывает поисковый запрос
  const handleKeyDown = (e) => {
    if (e.key === 'Escape') onChange('');
  };

  return (
    <div className="todo-search-block">
      <div className="todo-search">
        <div className="todo-search-field">
          {/* Управляемый input: буквы появляются сразу, задержка только у запроса */}
          <input
            ref={inputRef}
            className="todo-input todo-search-input"
            type="search"
            value={value}
            onChange={(e) => onChange(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Поиск по задачам"
            aria-label="Поиск по задачам"
          />
          <span className="search-status" aria-live="polite">
            {isSearching ? 'Поиск...' : ''}
          </span>
        </div>
        {value !== '' && (
          <button type="button" className="btn btn-secondary" onClick={handleClear}>
            Очистить
          </button>
        )}
      </div>

      {/* Доп. задание 3: история поиска — до 5 последних запросов */}
      {history.length > 0 && (
        <div className="search-history" aria-label="История поиска">
          <span className="search-history-label">Недавние:</span>
          {history.map((item) => (
            <button
              key={item}
              type="button"
              className="history-tag"
              onClick={() => onPickHistory(item)}
            >
              {item}
            </button>
          ))}
          <button type="button" className="btn-link" onClick={onClearHistory}>
            Очистить историю
          </button>
        </div>
      )}
    </div>
  );
}

export default TodoSearch;
