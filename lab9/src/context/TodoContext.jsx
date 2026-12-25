import { createContext, useContext, useEffect, useState } from 'react';

const STORAGE_KEY = 'todos';

// Шаги 1–2: ленивая инициализация — localStorage читается только при монтировании.
// Если данных нет (null) или JSON битый — начинаем с пустого массива.
function loadTodos() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    const parsed = saved ? JSON.parse(saved) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

const TodoContext = createContext(null);

export function TodoProvider({ children }) {
  const [todos, setTodos] = useState(loadTodos);

  // Сохранение при каждом изменении todos
  useEffect(() => {
    const data = JSON.stringify(todos);
    localStorage.setItem(STORAGE_KEY, data);
  }, [todos]);

  // Шаг 3: операции с задачами. Массив не мутируем (никаких push) —
  // каждый раз создаём новый, иначе React не увидит изменений.
  const addTodo = (text) =>
    setTodos([...todos, { id: Date.now(), text, completed: false }]);

  const toggleTodo = (id) =>
    setTodos(todos.map((t) => (t.id === id ? { ...t, completed: !t.completed } : t)));

  const deleteTodo = (id) => setTodos(todos.filter((t) => t.id !== id));

  // Доп. задание 1: изменение текста задачи
  const editTodo = (id, text) =>
    setTodos(todos.map((t) => (t.id === id ? { ...t, text } : t)));

  // Доп. задание 3: удаление всех выполненных задач сразу
  const clearCompleted = () => setTodos(todos.filter((t) => !t.completed));

  const value = { todos, addTodo, toggleTodo, deleteTodo, editTodo, clearCompleted };

  return <TodoContext.Provider value={value}>{children}</TodoContext.Provider>;
}

// useTodos() — доступ к задачам из любого компонента без сквозных props
// eslint-disable-next-line react/only-export-components
export const useTodos = () => useContext(TodoContext);
