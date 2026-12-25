import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { TodoProvider } from './context/TodoContext.jsx';
import './index.css';
import App from './App.jsx';

// Шаг 7: оборачиваем App в провайдер — задачи доступны любому компоненту
createRoot(document.getElementById('root')).render(
  <StrictMode>
    <TodoProvider>
      <App />
    </TodoProvider>
  </StrictMode>
);
