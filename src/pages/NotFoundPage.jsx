import { Link, useLocation } from 'react-router-dom';
import styles from './Page.module.css';

// Страница 404 для любых неизвестных адресов (path="*")
export default function NotFoundPage() {
  const location = useLocation();

  return (
    <section className={`${styles.panel}`} aria-labelledby="not-found-title">
      <p className={styles.notFound} aria-hidden="true">
        404
      </p>
      <h1 id="not-found-title">Страница не найдена</h1>
      <p className={styles.muted}>
        Адреса <code>{location.pathname}</code> в магазине нет.
      </p>
      <p>
        <Link to="/" className="btn">
          На главную
        </Link>
      </p>
    </section>
  );
}
