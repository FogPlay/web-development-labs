// Шаг 1. Единые правила проверки названия задачи.
// Чистая функция без React: используется и в TodoForm.jsx, и в TodoItem.jsx.
export const MAX_TODO_LENGTH = 100;

export function validateTodoTitle(rawValue) {
  // trim() отсекает пустую строку и строку из одних пробелов ("   ")
  const trimmed = rawValue.trim();

  if (!trimmed) {
    return 'Название задачи не может быть пустым';
  }

  // Длину считаем по исходной строке, чтобы ошибка совпадала со счётчиком в UI
  if (rawValue.length > MAX_TODO_LENGTH) {
    return `Максимальная длина — ${MAX_TODO_LENGTH} символов (сейчас ${rawValue.length})`;
  }

  return '';
}
