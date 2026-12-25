import styles from './StockBadge.module.css';

// Бейдж наличия товара
export default function StockBadge({ inStock }) {
  return (
    <span className={`${styles.badge} ${inStock ? styles.in : styles.out}`}>
      {inStock ? 'В наличии' : 'Нет в наличии'}
    </span>
  );
}
