import { useState } from 'react';
import styles from './ProductImage.module.css';

// SVG-заглушка из public/ — на случай пустого или битого URL
export const PLACEHOLDER = `${import.meta.env.BASE_URL}placeholder.svg`;

export default function ProductImage({ src, alt, className = '' }) {
  // Запоминаем, для какого src случилась ошибка: при смене товара
  // новый src снова пробуем загрузить
  const [failedSrc, setFailedSrc] = useState(null);
  const showPlaceholder = !src || failedSrc === src;

  return (
    <img
      className={`${styles.image} ${className}`}
      src={showPlaceholder ? PLACEHOLDER : src}
      alt={showPlaceholder ? `${alt} (нет изображения)` : alt}
      loading="lazy"
      onError={() => setFailedSrc(src)}
    />
  );
}
