import { useRef, useState } from 'react';
import { validateTodoTitle } from '../utils/todoValidation.js';

// Доп. задание 1: подсветка совпадения тегом <mark> без RegExp —
// строка делится на 3 части через toLowerCase().indexOf() и slice()
function highlightMatch(text, query) {
  if (!query) return text;
  const index = text.toLowerCase().indexOf(query.toLowerCase());
  if (index === -1) return text;
  const end = index + query.length;
  return (
    <>
      {text.slice(0, index)}
      <mark>{text.slice(index, end)}</mark>
      {text.slice(end)}
    </>
  );
}

function TodoItem({ todo, onToggle, onDelete, onEdit, highlight = '' }) {
  // Редактирование по двойному клику (из лаб. №8)
  const [isEditing, setIsEditing] = useState(false);
  const [draft, setDraft] = useState(todo.text);
  const [editError, setEditError] = useState('');
  const cancelledRef = useRef(false);
  const errorId = `todo-edit-error-${todo.id}`;

  const startEdit = () => {
    cancelledRef.current = false;
    setDraft(todo.text);
    setEditError('');
    setIsEditing(true);
  };

  // Шаг 2: при сохранении проверяем черновик теми же правилами, что и форма
  const saveEdit = () => {
    const error = validateTodoTitle(draft);
    if (error) {
      setEditError(error); // сохранение заблокировано, сообщение под полем
      return;
    }
    const value = draft.trim();
    if (value !== todo.text) onEdit(todo.id, value);
    setIsEditing(false);
  };

  const cancelEdit = () => {
    cancelledRef.current = true;
    setDraft(todo.text);
    setEditError('');
    setIsEditing(false);
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter') saveEdit();
    if (e.key === 'Escape') {
      e.preventDefault();
      cancelEdit();
    }
  };

  // При отмене через Escape поле исчезает, и браузер может прислать blur —
  // флаг в ref не даёт сохранить черновик после отмены
  const handleBlur = () => {
    if (cancelledRef.current) {
      cancelledRef.current = false;
      return;
    }
    saveEdit();
  };

  const handleChange = (e) => {
    setDraft(e.target.value);
    // Ошибка обновляется вместе с вводом, если она уже показана
    if (editError) setEditError(validateTodoTitle(e.target.value));
  };

  return (
    <li className={`todo-item${todo.completed ? ' is-completed' : ''}`}>
      <input
        type="checkbox"
        checked={todo.completed}
        onChange={() => onToggle(todo.id)}
        aria-label={`Отметить «${todo.text}» выполненной`}
      />

      {isEditing ? (
        <div className="todo-edit">
          <input
            className={`todo-edit-input${editError ? ' is-invalid' : ''}`}
            value={draft}
            onChange={handleChange}
            onKeyDown={handleKeyDown}
            onBlur={handleBlur}
            aria-label="Новый текст задачи"
            aria-invalid={Boolean(editError)}
            aria-describedby={editError ? errorId : undefined}
            autoFocus
          />
          {editError && (
            <p id={errorId} className="form-error" role="alert">{editError}</p>
          )}
        </div>
      ) : (
        <span className="todo-text" onDoubleClick={startEdit} title="Двойной клик — редактировать">
          {highlightMatch(todo.text, highlight)}
        </span>
      )}

      <button type="button" className="btn-delete" onClick={() => onDelete(todo.id)}>
        Удалить
      </button>
    </li>
  );
}

export default TodoItem;
