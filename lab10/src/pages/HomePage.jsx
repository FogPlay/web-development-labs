import { useMemo } from 'react';
import { useSearchParams } from 'react-router-dom';
import { fetchCategories, fetchProducts } from '../api/client';
import FilterBar from '../components/FilterBar/FilterBar';
import ProductList from '../components/ProductList/ProductList';
import { EmptyState, ErrorState, Loader } from '../components/StatusView/StatusView';
import { useAsync } from '../hooks/useAsync';
import { useDebounce } from '../hooks/useDebounce';
import { filterProducts } from '../utils/calculations';
import { formatNumber, pluralize } from '../utils/formatters';
import { validatePriceRange } from '../utils/validators';
import styles from './Page.module.css';

// Каталог товаров: живой поиск + фильтры.
// Фильтры лежат в адресной строке (?q=&category=&min=&max=&stock=1),
// поэтому при возврате с карточки товара они восстанавливаются.
export default function HomePage() {
  const [searchParams, setSearchParams] = useSearchParams();

  const q = searchParams.get('q') ?? '';
  const category = searchParams.get('category') ?? '';
  const min = searchParams.get('min') ?? '';
  const max = searchParams.get('max') ?? '';
  const inStock = searchParams.get('stock') === '1';
  const filters = { q, category, min, max, inStock };

  function handleChange(name, value) {
    setSearchParams(
      (prev) => {
        const next = new URLSearchParams(prev);
        const key = name === 'inStock' ? 'stock' : name;
        const stored = name === 'inStock' ? (value ? '1' : '') : value;
        if (stored) next.set(key, stored);
        else next.delete(key);
        return next;
      },
      { replace: true }, // не засоряем историю каждым символом
    );
  }

  function handleReset() {
    setSearchParams({}, { replace: true });
  }

  // Поле поиска меняется мгновенно, а запрос — через 300 мс тишины
  const debouncedQuery = useDebounce(q.trim(), 300);
  const isTyping = q.trim() !== debouncedQuery;

  // Запрос к API; при новом debouncedQuery прошлый запрос отменяется (AbortController)
  const products = useAsync((signal) => fetchProducts(debouncedQuery, signal), [debouncedQuery]);
  const categories = useAsync((signal) => fetchCategories(signal), []);

  // Валидация диапазона цены: при ошибке ценовой фильтр не применяется
  const priceRange = useMemo(() => validatePriceRange(min, max), [min, max]);
  const productsData = products.data;

  // Мемоизированный отфильтрованный список
  const visibleProducts = useMemo(
    () =>
      filterProducts(productsData ?? [], {
        category,
        inStockOnly: inStock,
        priceRange: priceRange.isValid ? priceRange : { min: null, max: null },
      }),
    [productsData, category, inStock, priceRange],
  );

  const total = products.data?.length ?? 0;

  function renderContent() {
    if (products.status === 'error') {
      return <ErrorState message="Не удалось загрузить каталог" onRetry={products.retry} />;
    }
    // idle и первая загрузка — данных ещё нет
    if (!products.data) {
      return <Loader text="Загружаем каталог..." />;
    }
    if (visibleProducts.length === 0) {
      return (
        <EmptyState title="Ничего не найдено">
          <p>Попробуйте изменить запрос или сбросить фильтры.</p>
          <button type="button" className="btn" onClick={handleReset}>
            Сбросить фильтры
          </button>
        </EmptyState>
      );
    }
    return <ProductList products={visibleProducts} />;
  }

  return (
    <section aria-labelledby="catalog-title">
      <div className={styles.heading}>
        <h1 id="catalog-title">Каталог товаров</h1>
        {products.data && (
          <p className={styles.muted} aria-live="polite">
            Найдено: {formatNumber(visibleProducts.length)} из {formatNumber(total)}{' '}
            {pluralize(total, ['товара', 'товаров', 'товаров'])}
          </p>
        )}
      </div>

      <FilterBar
        filters={filters}
        onChange={handleChange}
        onReset={handleReset}
        categories={categories.data ?? []}
        priceErrors={priceRange.errors}
        isSearching={isTyping || products.status === 'loading'}
      />

      {/* Пока идёт повторный поиск, показываем старый список полупрозрачным */}
      <div className={products.status === 'loading' && products.data ? styles.stale : ''}>{renderContent()}</div>
    </section>
  );
}
