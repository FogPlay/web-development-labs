import { Link } from 'react-router-dom';

// Заглушка лежит в public/, поэтому доступна по абсолютному пути
export const NO_POSTER = `${import.meta.env.BASE_URL}no-poster.svg`;

function MovieCard({ movie }) {
  // OMDb часто возвращает Poster: "N/A" — это не ошибка, а особенность данных
  const posterUrl = movie.Poster && movie.Poster !== 'N/A' ? movie.Poster : NO_POSTER;

  return (
    <article className="movie-card">
      {/* Link вместо <a href>: переход без перезагрузки вкладки.
          В state передаём фильм, чтобы страница деталей сразу показала
          заголовок и постер, не дожидаясь ответа сервера. */}
      <Link to={`/movie/${movie.imdbID}`} state={{ movie }} className="movie-card__link">
        <img
          className="movie-card__poster"
          src={posterUrl}
          alt={movie.Title}
          onError={(e) => { e.currentTarget.src = NO_POSTER; }}
        />
        <div className="movie-card__body">
          <h3 className="movie-card__title">{movie.Title}</h3>
          <p className="movie-card__year">{movie.Year}</p>
        </div>
      </Link>
    </article>
  );
}

export default MovieCard;
