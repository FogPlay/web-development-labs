import ProductCard from '../ProductCard/ProductCard';
import styles from './ProductList.module.css';

// Сетка карточек на Flexbox; key — стабильный id товара
export default function ProductList({ products }) {
  return (
    <ul className={styles.list}>
      {products.map((product) => (
        <li key={product.id} className={styles.item}>
          <ProductCard product={product} />
        </li>
      ))}
    </ul>
  );
}
