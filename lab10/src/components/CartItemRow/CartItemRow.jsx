import { Link } from 'react-router-dom';
import { useCartContext } from '../../context/CartContext';
import { formatPrice } from '../../utils/formatters';
import ProductImage from '../ProductImage/ProductImage';
import styles from './CartItemRow.module.css';

// Строка корзины: картинка, название, +/-, сумма, удаление
export default function CartItemRow({ item }) {
  const { changeQuantity, removeFromCart } = useCartContext();

  return (
    <article className={styles.row}>
      <ProductImage src={item.image} alt={item.title} className={styles.image} />

      <div className={styles.info}>
        <h3 className={styles.title}>
          <Link to={`/product/${item.productId}`} state={{ from: '/cart' }}>
            {item.title}
          </Link>
        </h3>
        <p className={styles.muted}>{formatPrice(item.price)} за шт.</p>
      </div>

      <div className={styles.controls} role="group" aria-label={`Количество «${item.title}»`}>
        <button
          type="button"
          className="btn btn-secondary"
          onClick={() => changeQuantity(item.productId, -1)}
          aria-label="Уменьшить количество"
        >
          −
        </button>
        <span className={styles.quantity} aria-live="polite">
          {item.quantity}
        </span>
        <button
          type="button"
          className="btn btn-secondary"
          onClick={() => changeQuantity(item.productId, 1)}
          aria-label="Увеличить количество"
        >
          +
        </button>
      </div>

      <p className={styles.sum}>{formatPrice(item.price * item.quantity)}</p>

      <button
        type="button"
        className="btn btn-danger"
        onClick={() => removeFromCart(item.productId)}
        aria-label={`Удалить «${item.title}» из корзины`}
      >
        ✕
      </button>
    </article>
  );
}
