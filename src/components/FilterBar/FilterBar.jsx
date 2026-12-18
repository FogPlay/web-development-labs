import { formatCategory } from '../../utils/formatters';
import styles from './FilterBar.module.css';

// Панель живого поиска и фильтров. Все поля управляемые (value + onChange),
// состояние хранится на HomePage (в URL), здесь только отображение.
export default function FilterBar({ filters, onChange, onReset, categories, priceErrors, isSearching }) {
  const minError = priceErrors.min;
  const maxError = priceErrors.max;
  const rangeError = priceErrors.range;

  return (
    <section className={styles.panel} aria-labelledby="filters-title">
      <h2 id="filters-title" className="visually-hidden">
        Поиск и фильтры
      </h2>

      <form className={styles.form} role="search" noValidate onSubmit={(event) => event.preventDefault()}>
        <div className={`${styles.field} ${styles.search}`}>
          <label htmlFor="search">Поиск по названию</label>
          <div className={styles.searchRow}>
            <input
              id="search"
              type="search"
              placeholder="Например, iphone"
              value={filters.q}
              onChange={(event) => onChange('q', event.target.value)}
              aria-describedby="search-status"
              autoComplete="off"
            />
            {filters.q && (
              <button type="button" className="btn btn-secondary" onClick={() => onChange('q', '')}>
                Очистить
              </button>
            )}
          </div>
          <span id="search-status" className={styles.hint} aria-live="polite">
            {isSearching ? 'Поиск...' : 'Запрос отправляется через 300 мс после ввода'}
          </span>
        </div>

        <div className={styles.field}>
          <label htmlFor="category">Категория</label>
          <select id="category" value={filters.category} onChange={(event) => onChange('category', event.target.value)}>
            <option value="">Все категории</option>
            {categories.map((slug) => (
              <option key={slug} value={slug}>
                {formatCategory(slug)}
              </option>
            ))}
          </select>
        </div>

        <fieldset className={styles.price}>
          <legend>Цена, $</legend>
          <div className={styles.priceRow}>
            <div className={styles.field}>
              <label htmlFor="price-min">от</label>
              <input
                id="price-min"
                type="number"
                inputMode="decimal"
                min="0"
                value={filters.min}
                onChange={(event) => onChange('min', event.target.value)}
                aria-invalid={Boolean(minError || rangeError)}
                aria-describedby="price-error"
              />
            </div>
            <div className={styles.field}>
              <label htmlFor="price-max">до</label>
              <input
                id="price-max"
                type="number"
                inputMode="decimal"
                min="0"
                value={filters.max}
                onChange={(event) => onChange('max', event.target.value)}
                aria-invalid={Boolean(maxError || rangeError)}
                aria-describedby="price-error"
              />
            </div>
          </div>
          <p id="price-error" className={styles.error} role="alert">
            {minError || maxError || rangeError}
          </p>
        </fieldset>

        <div className={styles.actions}>
          <label className={styles.checkbox}>
            <input
              type="checkbox"
              checked={filters.inStock}
              onChange={(event) => onChange('inStock', event.target.checked)}
            />
            Только в наличии
          </label>
          <button type="button" className="btn btn-secondary" onClick={onReset}>
            Сбросить фильтры
          </button>
        </div>
      </form>
    </section>
  );
}
