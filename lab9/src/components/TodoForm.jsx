import { useRef, useState } from 'react';
import { MAX_TODO_LENGTH, validateTodoTitle } from '../utils/todoValidation.js';

// Шаг 2. Форма с валидацией, счётчиком символов и aria-атрибутами
function TodoForm({ onAdd }) {
  const [text, setText] = useState('');
  const [touched, setTouched] = useState(false); // поле теряло фокус
  const [hasSubmitted, setHasSubmitted] = useState(false); // была попытка отправки
  const inputRef = useRef(null);

  const error = validateTodoTitle(text);
  const isTooLong = text.length > MAX_TODO_LENGTH;
  const isNearLimit = text.length >= MAX_TODO_LENGTH - 15 && !isTooLong;
  // Превышение лимита показываем сразу, пустое поле — только после blur или submit
  const showError = Boolean(error) && (isTooLong || touched || hasSubmitted);
  const describedBy = showError ? 'todo-form-error todo-form-counter' : 'todo-form-counter';

  const handleSubmit = (e) => {
    e.preventDefault();
    if (error) {
      setHasSubmitted(true);
      // Доп. задание 2: возвращаем фокус в поле при невалидной отправке
      inputRef.current?.focus();
      return;
    }
    onAdd(text.trim());
    // Сброс текста и флагов ошибок после успешного создания
    setText('');
    setTouched(false);
    setHasSubmitted(false);
  };

  const counterClass = `char-counter${isTooLong ? ' is-over' : isNearLimit ? ' is-near' : ''}`;

  return (
    // noValidate отключает стандартные браузерные тултипы
    <form className="todo-form-wrapper" onSubmit={handleSubmit} noValidate>
      <div className="todo-form">
        {/* maxLength не ставим: он молча обрезает вставленный текст */}
        <input
          ref={inputRef}
          className={`todo-input${showError ? ' is-invalid' : ''}`}
          value={text}
          onChange={(e) => setText(e.target.value)}
          onBlur={() => setTouched(true)}
          placeholder="Что нужно сделать?"
          aria-label="Текст новой задачи"
          aria-invalid={showError}
          aria-describedby={describedBy}
        />
        <button className="btn" type="submit" disabled={isTooLong}>Добавить</button>
      </div>

      <div className="todo-form-meta">
        {showError ? (
          <p id="todo-form-error" className="form-error" role="alert">{error}</p>
        ) : (
          <span className="form-hint">Не больше {MAX_TODO_LENGTH} символов</span>
        )}
        <span id="todo-form-counter" className={counterClass}>
          {text.length} / {MAX_TODO_LENGTH}
        </span>
      </div>
    </form>
  );
}

export default TodoForm;
