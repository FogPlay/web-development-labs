import { Link, useLocation } from 'react-router-dom';

// Доп. задание 2: страница для любого несуществующего адреса (path="*")
function NotFoundPage() {
  const { pathname } = useLocation();

  return (
    <section className="not-found">
      <p className="not-found__code">404</p>
      <h1 className="page-title">Страница не найдена</h1>
      <p className="page-subtitle">Адреса <code>{pathname}</code> в приложении нет.</p>
      <Link to="/" className="btn">На главную</Link>
    </section>
  );
}

export default NotFoundPage;
