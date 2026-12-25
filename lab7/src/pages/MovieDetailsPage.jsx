import { useEffect, useState } from 'react';
import { useParams, useNavigate, useLocation, Link } from 'react-router-dom';
import Spinner from '../components/Spinner.jsx';
import { NO_POSTER } from '../components/MovieCard.jsx';

const API_KEY = import.meta.env.VITE_OMDB_API_KEY;
// Идентификатор IMDb имеет вид tt + цифры, например tt0133093
const IMDB_ID = /^tt\d{5,}$/;

function MovieDetailsPage() {
  const { id } = useParams();        // параметр :id из адресной строки
  const navigate = useNavigate();    // программная навигация
  const location = useLocation();    // доступ к location.state

  // Предпросмотр из карточки. После F5 или по прямой ссылке state = null,
  // поэтому на него нельзя опираться — полные данные всегда грузим по id.
  const preview = location.state?.movie || null;

  const [movie, setMovie] = useState(preview);
  const [status, setStatus] = useState('loading'); // loading, error, success
  const [error, setError] = useState(null);

  // Неверный формат ID видно сразу по адресу — запрос к API не нужен
  const invalidId = !IMDB_ID.test(id);

  useEffect(() => {
    if (invalidId) return;

    const controller = new AbortController();

    const loadDetails = async () => {
      setStatus('loading');
      setError(null);
      try {
        if (!API_KEY) throw new Error('Не задан ключ VITE_OMDB_API_KEY в файле .env');

        const url = `https://www.omdbapi.com/?i=${id}&plot=full&apikey=${API_KEY}`;
        const res = await fetch(url, { signal: controller.signal });
        if (res.status === 401) throw new Error('Неверный API-ключ OMDb, проверьте файл .env');
        if (!res.ok) throw new Error(`Ошибка сети: ${res.status}`);

        const data = await res.json();
        if (data.Response === 'False') {
          throw new Error(data.Error === 'Incorrect IMDb ID.'
            ? `Фильм с ID «${id}» не найден`
            : data.Error);
        }

        setMovie(data);
        setStatus('success');
      } catch (err) {
        if (err.name === 'AbortError') return;
        setError(err.message);
        setStatus('error');
      }
    };

    loadDetails();
    return () => controller.abort();
  }, [id, invalidId]);

  const view = invalidId ? 'error' : status;
  const errorText = invalidId ? `Некорректный идентификатор фильма: «${id}»` : error;

  // Если страницу открыли по прямой ссылке, истории внутри приложения нет —
  // тогда «Назад» ведёт на главную, а не за пределы сайта.
  const goBack = () => {
    if (location.key !== 'default') navigate(-1);
    else navigate('/');
  };

  const posterUrl = movie?.Poster && movie.Poster !== 'N/A' ? movie.Poster : NO_POSTER;
  const show = (value) => (value && value !== 'N/A' ? value : '—');

  return (
    <section className="details">
      <button className="btn btn--ghost" onClick={goBack}>← Назад</button>

      {view === 'error' && (
        <div className="message message--error">
          <p>Ошибка: {errorText}</p>
          <Link to="/search">Перейти к поиску</Link>
        </div>
      )}

      {/* Пока нет даже предпросмотра — только спиннер */}
      {view === 'loading' && !movie && <Spinner text="Загружаем фильм..." />}

      {movie && view !== 'error' && (
        <div className="details__card">
          <img
            className="details__poster"
            src={posterUrl}
            alt={movie.Title}
            onError={(e) => { e.currentTarget.src = NO_POSTER; }}
          />

          <div className="details__info">
            <h1 className="details__title">
              {movie.Title} <span className="details__year">({movie.Year})</span>
            </h1>

            {view === 'loading' && <Spinner text="Загружаем подробности..." />}

            {view === 'success' && (
              <>
                <div className="details__tags">
                  {movie.Genre && movie.Genre !== 'N/A' &&
                    movie.Genre.split(', ').map((g) => <span key={g} className="tag">{g}</span>)}
                  {movie.imdbRating && movie.imdbRating !== 'N/A' && (
                    <span className="tag tag--rating">★ {movie.imdbRating}</span>
                  )}
                </div>

                <p className="details__plot">{show(movie.Plot)}</p>

                <dl className="details__facts">
                  <dt>Режиссёр</dt><dd>{show(movie.Director)}</dd>
                  <dt>В ролях</dt><dd>{show(movie.Actors)}</dd>
                  <dt>Длительность</dt><dd>{show(movie.Runtime)}</dd>
                  <dt>Страна</dt><dd>{show(movie.Country)}</dd>
                  <dt>Премьера</dt><dd>{show(movie.Released)}</dd>
                  <dt>Награды</dt><dd>{show(movie.Awards)}</dd>
                </dl>
              </>
            )}
          </div>
        </div>
      )}
    </section>
  );
}

export default MovieDetailsPage;
