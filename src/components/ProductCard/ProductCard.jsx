import { Link, useLocation } from 'react-router-dom';
import { useCartContext } from '../../context/CartContext';
import { formatCategory, formatPrice, formatRating } from '../../utils/formatters';
import ProductImage from '../ProductImage/ProductImage';
import StockBadge from '../StockBadge/StockBadge';
import styles from './ProductCard.module.css';

export default function ProductCard({ product }) {
  const { addToCart, getQuantity } = useCartContext();
  const location = useLocation();
  const inCart = getQuantity(product.id);
  // Передаём текущий путь с фильтрами — кнопка «Назад» на карточке вернёт сюда
  const from = location.pathname + location.search;

  return (
    <article className={styles.card}>
      <Link to={`/product/${product.id}`} state={{ from }} className={styles.imageLink} tabIndex={-1}>
        <ProductImage src={product.image} alt={product.title} />
      </Link>

      <div className={styles.body}>
        <p className={styles.category}>{formatCategory(product.category)}</p>
        <h3 className={styles.title}>
          <Link to={`/product/${product.id}`} state={{ from }}>
            {product.title}
          </Link>
        </h3>
        <div className={styles.meta}>
          <span aria-label={`Рейтинг ${formatRating(product.rating)} из 5`}>★ {formatRating(product.rating)}</span>
          <StockBadge inStock={product.inStock} />
        </div>
      </div>

      <div className={styles.footer}>
        <p className={styles.price}>{formatPrice(product.price)}</p>
        <button
          type="button"
          className="btn"
          onClick={() => addToCart(product)}
          disabled={!product.inStock}
          aria-label={`Добавить «${product.title}» в корзину`}
        >
          {inCart > 0 ? `В корзине: ${inCart}` : 'В корзину'}
        </button>
      </div>
    </article>
  );
}
