import { useMemo } from 'react';
import { Link, NavLink, Outlet } from 'react-router-dom';
import { useCartContext } from '../../context/CartContext';
import { calcCartTotals } from '../../utils/calculations';
import { formatPrice } from '../../utils/formatters';
import styles from './Layout.module.css';

// Подсветка активного пункта меню
const navClass = ({ isActive }) => (isActive ? `${styles.navLink} ${styles.active}` : styles.navLink);

// Каркас приложения на CSS Grid: header / sidebar / main / footer
export default function Layout() {
  const { items, promoCode } = useCartContext();
  const totals = useMemo(() => calcCartTotals(items, promoCode), [items, promoCode]);

  return (
    <div className={styles.layout}>
      <header className={styles.header}>
        <Link to="/" className={styles.logo}>
          🛒 Корзинка
        </Link>
        <nav aria-label="Основное меню">
          <ul className={styles.nav}>
            <li>
              <NavLink to="/" end className={navClass}>
                Каталог
              </NavLink>
            </li>
            <li>
              <NavLink to="/cart" className={navClass}>
                Корзина
                {totals.itemsCount > 0 && (
                  <span className={styles.badge} aria-label={`товаров: ${totals.itemsCount}`}>
                    {totals.itemsCount}
                  </span>
                )}
              </NavLink>
            </li>
            <li>
              <NavLink to="/checkout" className={navClass}>
                Оформление
              </NavLink>
            </li>
          </ul>
        </nav>
      </header>

      <aside className={styles.sidebar} aria-labelledby="sidebar-title">
        <h2 id="sidebar-title" className={styles.sidebarTitle}>
          Ваша корзина
        </h2>
        {totals.itemsCount === 0 ? (
          <p className={styles.muted}>Пока пусто</p>
        ) : (
          <dl className={styles.summary}>
            <div className={styles.row}>
              <dt>Товаров</dt>
              <dd>{totals.itemsCount}</dd>
            </div>
            <div className={styles.row}>
              <dt>Итого с НДС</dt>
              <dd className={styles.total}>{formatPrice(totals.total)}</dd>
            </div>
          </dl>
        )}
        <Link to="/cart" className="btn btn-secondary">
          Перейти в корзину
        </Link>
      </aside>

      <main className={styles.main}>
        <Outlet />
      </main>

      <footer className={styles.footer}>
        <p>© 2026 «Корзинка» — учебный SPA-проект. Данные: DummyJSON</p>
      </footer>
    </div>
  );
}
