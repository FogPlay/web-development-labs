import { lazy, Suspense } from 'react';
import { Routes, Route } from 'react-router-dom';
import Navbar from './components/Navbar.jsx';
import Spinner from './components/Spinner.jsx';

// Доп. задание 3: страницы подгружаются динамически (React.lazy),
// каждая попадает в отдельный чанк сборки.
const HomePage = lazy(() => import('./pages/HomePage.jsx'));
const SearchPage = lazy(() => import('./pages/SearchPage.jsx'));
const MovieDetailsPage = lazy(() => import('./pages/MovieDetailsPage.jsx'));
const NotFoundPage = lazy(() => import('./pages/NotFoundPage.jsx'));

function App() {
  return (
    <div className="app">
      <Navbar />
      <main className="container">
        {/* Пока чанк страницы грузится, показываем спиннер */}
        <Suspense fallback={<Spinner text="Загрузка страницы..." />}>
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/search" element={<SearchPage />} />
            <Route path="/movie/:id" element={<MovieDetailsPage />} />
            {/* Доп. задание 2: перехват всех несуществующих адресов */}
            <Route path="*" element={<NotFoundPage />} />
          </Routes>
        </Suspense>
      </main>
    </div>
  );
}

export default App;
