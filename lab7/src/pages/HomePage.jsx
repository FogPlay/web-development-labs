import { useEffect, useState } from 'react';
import MovieCard from '../components/MovieCard.jsx';
import Spinner from '../components/Spinner.jsx';

const API_KEY = import.meta.env.VITE_OMDB_API_KEY;
const COLLECTION = 'Marvel'; // популярная подборка для главной страницы

function HomePage() {
  const [movies, setMovies] = useState([]);
  const [status, setStatus] = useState('loading'); // loading, error, success
  const [error, setError] = useState(null);

  // Загрузка подборки при монтировании страницы
  useEffect(() => {
    const controller = new AbortController();

    const loadCollection = async () => {
      setStatus('loading');
      setError(null);
      try {
        if (!API_KEY) throw new Error('Не задан ключ VITE_OMDB_API_KEY в файле .env');

        const res = await fetch(
          `https://www.omdbapi.com/?s=${encodeURIComponent(COLLECTION)}&type=movie&apikey=${API_KEY}`,
          { signal: controller.signal }
        );
        if (res.status === 401) throw new Error('Неверный API-ключ OMDb, проверьте файл .env');
        if (!res.ok) throw new Error(`Ошибка сети: ${res.status}`);

        const data = await res.json();
        // OMDb возвращает { Response: "False", Error: "..." }, если что-то не так
        if (data.Error) throw new Error(data.Error);

        setMovies(data.Search || []);
        setStatus('success');
      } catch (err) {
        // Запрос отменён при уходе со страницы — ошибку не показываем
        if (err.name === 'AbortError') return;
        setError(err.message);
        setStatus('error');
      }
    };

    loadCollection();
    return () => controller.abort();
  }, []);

  return (
    <section>
      <h1 className="page-title">Популярное: {COLLECTION}</h1>
      <p className="page-subtitle">Подборка загружается автоматически при открытии главной страницы.</p>

      {status === 'loading' && <Spinner text="Загружаем подборку..." />}

      {status === 'error' && <p className="message message--error">Ошибка: {error}</p>}

      {status === 'success' && (
        <div className="movie-list">
          {movies.map((movie) => (
            <MovieCard key={movie.imdbID} movie={movie} />
          ))}
        </div>
      )}
    </section>
  );
}

export default HomePage;
