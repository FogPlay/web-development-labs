import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import MovieCard from '../components/MovieCard.jsx';
import Spinner from '../components/Spinner.jsx';

const API_KEY = import.meta.env.VITE_OMDB_API_KEY;

function SearchPage() {
  // Доп. задание 1: запрос хранится в адресной строке (?q=Matrix).
  // Так результаты переживают F5, ссылкой можно поделиться,
  // а кнопка «Назад» возвращает к прошлому запросу.
  const [searchParams, setSearchParams] = useSearchParams();
  const q = searchParams.get('q') || '';

  const [query, setQuery] = useState(q); // текст в поле ввода
  const [movies, setMovies] = useState([]);
  const [status, setStatus] = useState('idle'); // idle, loading, error, success
  const [error, setError] = useState(null);

  // Если q поменялся извне (кнопки «Назад»/«Вперёд»), обновляем поле ввода.
  // Делаем это прямо во время рендера, а не в useEffect — так советует React.
  const [prevQ, setPrevQ] = useState(q);
  if (q !== prevQ) {
    setPrevQ(q);
    setQuery(q);
  }

  // Пустой ?q — значит поиска ещё не было
  const view = q.trim() ? status : 'idle';

  // Запрос к API выполняется при каждом изменении параметра ?q
  useEffect(() => {
    if (!q.trim()) return;

    const controller = new AbortController();

    const fetchMovies = async () => {
      setStatus('loading');
      setError(null);
      try {
        if (!API_KEY) throw new Error('Не задан ключ VITE_OMDB_API_KEY в файле .env');

        const res = await fetch(
          `https://www.omdbapi.com/?s=${encodeURIComponent(q.trim())}&apikey=${API_KEY}`,
          { signal: controller.signal }
        );
        if (res.status === 401) throw new Error('Неверный API-ключ OMDb, проверьте файл .env');
        if (!res.ok) throw new Error(`Ошибка сети: ${res.status}`);

        const data = await res.json();
        if (data.Error) {
          // "Movie not found!" — это не сбой, а пустой результат
          if (data.Error === 'Movie not found!') {
            setMovies([]);
            setStatus('success');
            return;
          }
          throw new Error(data.Error);
        }

        setMovies(data.Search || []);
        setStatus('success');
      } catch (err) {
        if (err.name === 'AbortError') return;
        setMovies([]);
        setError(err.message);
        setStatus('error');
      }
    };

    fetchMovies();
    return () => controller.abort();
  }, [q]);

  const handleSubmit = (e) => {
    e.preventDefault();
    const value = query.trim();
    // Меняем URL — useEffect выше сам выполнит запрос
    setSearchParams(value ? { q: value } : {});
  };

  return (
    <section>
      <h1 className="page-title">Поиск фильмов</h1>

      <form className="search-form" onSubmit={handleSubmit}>
        <input
          className="search-form__input"
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Например, Matrix"
          aria-label="Название фильма"
        />
        <button className="btn" type="submit" disabled={view === 'loading' || !query.trim()}>
          Найти
        </button>
      </form>

      {view === 'idle' && (
        <p className="message">Введите название фильма и нажмите «Найти».</p>
      )}

      {view === 'loading' && <Spinner text="Ищем фильмы..." />}

      {view === 'error' && <p className="message message--error">Ошибка: {error}</p>}

      {view === 'success' && movies.length === 0 && (
        <p className="message">По запросу «{q}» ничего не найдено.</p>
      )}

      {view === 'success' && movies.length > 0 && (
        <>
          <p className="page-subtitle">Результаты по запросу «{q}»: {movies.length}</p>
          <div className="movie-list">
            {movies.map((movie) => (
              <MovieCard key={movie.imdbID} movie={movie} />
            ))}
          </div>
        </>
      )}
    </section>
  );
}

export default SearchPage;
