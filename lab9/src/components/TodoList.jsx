import TodoItem from './TodoItem.jsx';

// Сообщения для пустого списка в разных режимах фильтра
const EMPTY_MESSAGES = {
  all: 'Задач пока нет',
  active: 'Активных задач нет',
  completed: 'Выполненных задач нет',
};

function TodoList({
  todos,
  totalCount,
  filter,
  onToggle,
  onDelete,
  onEdit,
  searchError,
  isSearchActive,
  highlight,
}) {
  // Приоритет состояний: ошибка поиска → пустой поиск → пустой список
  if (searchError) {
    return <p className="empty-state error-state" role="alert">{searchError}</p>;
  }

  if (todos.length === 0) {
    if (isSearchActive) {
      return <p className="empty-state">По вашему запросу задачи не найдены</p>;
    }
    const message = totalCount === 0 ? EMPTY_MESSAGES.all : (EMPTY_MESSAGES[filter] ?? EMPTY_MESSAGES.all);
    return <p className="empty-state">{message}</p>;
  }

  return (
    <ul className="todo-list">
      {todos.map((t) => (
        <TodoItem
          key={t.id}
          todo={t}
          onToggle={onToggle}
          onDelete={onDelete}
          onEdit={onEdit}
          highlight={highlight}
        />
      ))}
    </ul>
  );
}

export default TodoList;
