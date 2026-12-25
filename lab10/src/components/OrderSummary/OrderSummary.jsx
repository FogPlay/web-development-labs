import { formatPercent, formatPrice } from '../../utils/formatters';
import styles from './OrderSummary.module.css';

// Строки итогов: подытог, скидка, НДС, итог. totals считается в useMemo снаружи.
export default function OrderSummary({ totals, title = 'Итого', children }) {
  return (
    <section className={styles.summary} aria-labelledby="summary-title">
      <h2 id="summary-title" className={styles.title}>
        {title}
      </h2>
      <dl className={styles.list}>
        <div className={styles.row}>
          <dt>Товары ({totals.itemsCount} шт.)</dt>
          <dd>{formatPrice(totals.subtotal)}</dd>
        </div>
        <div className={styles.row}>
          <dt>Скидка{totals.discountRate > 0 && ` (${formatPercent(totals.discountRate)})`}</dt>
          <dd className={totals.discount > 0 ? styles.discount : ''}>
            {totals.discount > 0 ? `−${formatPrice(totals.discount)}` : formatPrice(0)}
          </dd>
        </div>
        <div className={styles.row}>
          <dt>НДС ({formatPercent(totals.vatRate)})</dt>
          <dd>{formatPrice(totals.vat)}</dd>
        </div>
        <div className={`${styles.row} ${styles.total}`}>
          <dt>К оплате</dt>
          <dd>{formatPrice(totals.total)}</dd>
        </div>
      </dl>
      {children}
    </section>
  );
}
