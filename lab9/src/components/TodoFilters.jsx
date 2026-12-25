// Три режима фильтрации
const FILTERS = [
  { value: 'all', label: 'Все' },
  { value: 'active', label: 'Активные' },
  { value: 'completed', label: 'Выполненные' },
];

function TodoFilters({
  filter,
  onChange,
  activeCount,
  completedCount,
  onClearCompleted,
  isSearchActive,
  foundCount,
  totalCount,
}) {
  return (
    <div className="todo-filters">
      {/* Доп. задание 1 (лаб. 9): при активном поиске — «Найдено: 3 из 10»,
          иначе счётчик оставшихся дел из лаб. 8 */}
      <span className="todo-counter">
        {isSearchActive ? `Найдено: ${foundCount} из ${totalCount}` : `Осталось: ${activeCount}`}
      </span>

      <div className="filter-buttons" role="group" aria-label="Фильтр задач">
        {FILTERS.map((f) => (
          <button
            key={f.value}
            type="button"
            className={`filter-btn${filter === f.value ? ' is-active' : ''}`}
            aria-pressed={filter === f.value}
            onClick={() => onChange(f.value)}
          >
            {f.label}
          </button>
        ))}
      </div>

      <button
        type="button"
        className="btn-link"
        onClick={onClearCompleted}
        disabled={completedCount === 0}
      >
        Очистить выполненные
      </button>
    </div>
  );
}

export default TodoFilters;
