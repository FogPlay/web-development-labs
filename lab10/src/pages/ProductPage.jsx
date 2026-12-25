import { Link, useLocation, useNavigate, useParams } from 'react-router-dom';
import { fetchProductById } from '../api/client';
import ProductImage from '../components/ProductImage/ProductImage';
import StockBadge from '../components/StockBadge/StockBadge';
import { EmptyState, ErrorState, Loader } from '../components/StatusView/StatusView';
import { useCartContext } from '../context/CartContext';
import { useAsync } from '../hooks/useAsync';
import { formatCategory, formatPrice, formatRating } from '../utils/formatters';
import styles from './Page.module.css';

// Детальная карточка /product/:id
export default function ProductPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const { addToCart, changeQuantity, getQuantity } = useCartContext();

  // Откуда пришли (каталог с фильтрами); при прямом заходе по URL — на главную
  const backTo = location.state?.from ?? '/';

  // При переходе к другому id прошлый запрос отменяется
  const product = useAsync((signal) => fetchProductById(id, signal), [id]);

  function renderContent() {
    if (product.status === 'error') {
      // 404 (или 400 для нечислового id) от API — такого товара нет
      if (product.error?.status >= 400 && product.error?.status < 500) {
        return (
          <EmptyState title={`Товар с id «${id}» не найден`}>
            <p>Возможно, он был удалён или ссылка неверна.</p>
            <Link to="/" className="btn">
              Перейти в каталог
            </Link>
          </EmptyState>
        );
      }
      return <ErrorState message="Не удалось загрузить товар" onRetry={product.retry} />;
    }
    // Пока грузится новый id, старый товар не показываем
    if (product.status !== 'success' || String(product.data.id) !== id) {
      return <Loader text="Загружаем товар..." />;
    }

    const item = product.data;
    const quantity = getQuantity(item.id);

    return (
      <article className={`${styles.panel} ${styles.details}`}>
        <div className={styles.detailsImage}>
          <ProductImage src={item.image} alt={item.title} />
        </div>

        <div className={styles.detailsInfo}>
          <p className={styles.muted}>{formatCategory(item.category)}</p>
          <h1>{item.title}</h1>
          <StockBadge inStock={item.inStock} />
          <p className={styles.price}>{formatPrice(item.price)}</p>

          <dl className={styles.props}>
            {item.brand && (
              <div>
                <dt>Бренд:</dt>
                <dd>{item.brand}</dd>
              </div>
            )}
            <div>
              <dt>Рейтинг:</dt>
              <dd>★ {formatRating(item.rating)} / 5</dd>
            </div>
            <div>
              <dt>Артикул:</dt>
              <dd>#{item.id}</dd>
            </div>
          </dl>

          <section aria-labelledby="description-title">
            <h2 id="description-title" className="visually-hidden">
              Описание
            </h2>
            <p>{item.description}</p>
          </section>

          <div className={styles.buttons}>
            {quantity === 0 ? (
              <button type="button" className="btn" onClick={() => addToCart(item)} disabled={!item.inStock}>
                Добавить в корзину
              </button>
            ) : (
              <>
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={() => changeQuantity(item.id, -1)}
                  aria-label="Уменьшить количество"
                >
                  −
                </button>
                <span className={styles.muted} aria-live="polite">
                  В корзине: {quantity}
                </span>
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={() => changeQuantity(item.id, 1)}
                  aria-label="Увеличить количество"
                >
                  +
                </button>
                <Link to="/cart" className="btn">
                  Перейти в корзину
                </Link>
              </>
            )}
          </div>
        </div>
      </article>
    );
  }

  return (
    <>
      <button type="button" className={`btn btn-secondary ${styles.back}`} onClick={() => navigate(backTo)}>
        ← {backTo === '/' ? 'В каталог' : 'Назад к результатам'}
      </button>
      {renderContent()}
    </>
  );
}
