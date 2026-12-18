import { Route, Routes } from 'react-router-dom';
import NotFoundPage from './pages/NotFoundPage';

// Карта маршрутов (заготовка)
export default function App() {
  return (
    <Routes>
      <Route index element={<h1>Корзинка — интернет-магазин</h1>} />
      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  );
}
