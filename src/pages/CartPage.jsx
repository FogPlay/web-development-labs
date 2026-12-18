import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import CartItemRow from '../components/CartItemRow/CartItemRow';
import OrderSummary from '../components/OrderSummary/OrderSummary';
import PromoForm from '../components/PromoForm/PromoForm';
import { EmptyState } from '../components/StatusView/StatusView';
import { useCartContext } from '../context/CartContext';
import { AUTO_DISCOUNT_RATE, AUTO_DISCOUNT_THRESHOLD, calcCartTotals } from '../utils/calculations';
import { formatPercent, formatPrice } from '../utils/formatters';
import styles from './Page.module.css';

// Корзина /cart: CRUD позиций и расчёт подытога, скидки, НДС и итога
export default function CartPage() {
  const { items, promoCode, clearCart } = useCartContext();

  // Итоги считаются заново только при изменении корзины или промокода
  const totals = useMemo(() => calcCartTotals(items, promoCode), [items, promoCode]);
  const leftToDiscount = AUTO_DISCOUNT_THRESHOLD - totals.subtotal;

  if (items.length === 0) {
    return (
      <section aria-labelledby="cart-title">
        <div className={styles.heading}>
          <h1 id="cart-title">Корзина</h1>
        </div>
        <EmptyState title="Корзина пуста">
          <p>Добавьте товары из каталога.</p>
          <Link to="/" className="btn">
            Перейти в каталог
          </Link>
        </EmptyState>
      </section>
    );
  }

  return (
    <section aria-labelledby="cart-title">
      <div className={styles.heading}>
        <h1 id="cart-title">Корзина</h1>
        <button type="button" className="btn btn-danger" onClick={clearCart}>
          Очистить корзину
        </button>
      </div>

      <div className={styles.cart}>
        <ul className={styles.cartList}>
          {items.map((item) => (
            <li key={item.productId}>
              <CartItemRow item={item} />
            </li>
          ))}
        </ul>

        <div className={styles.cartSide}>
          <OrderSummary totals={totals}>
            {leftToDiscount > 0 && (
              <p className={styles.muted}>
                До скидки {formatPercent(AUTO_DISCOUNT_RATE)} осталось {formatPrice(leftToDiscount)}
              </p>
            )}
            <PromoForm />
            <Link to="/checkout" className="btn">
              Оформить заказ
            </Link>
          </OrderSummary>
        </div>
      </div>
    </section>
  );
}
