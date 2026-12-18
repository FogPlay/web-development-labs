import styles from './StatusView.module.css';

// Состояние «загрузка»
export function Loader({ text = 'Загрузка...' }) {
  return (
    <div className={styles.box} role="status" aria-live="polite">
      <span className={styles.spinner} aria-hidden="true" />
      <p>{text}</p>
    </div>
  );
}

// Состояние «ошибка» с кнопкой повтора
export function ErrorState({ message = 'Не удалось загрузить данные', onRetry }) {
  return (
    <div className={`${styles.box} ${styles.error}`} role="alert">
      <p className={styles.title}>⚠️ {message}</p>
      <p className={styles.hint}>Проверьте подключение к интернету и попробуйте ещё раз.</p>
      {onRetry && (
        <button type="button" className="btn" onClick={onRetry}>
          Повторить
        </button>
      )}
    </div>
  );
}

// Пустой результат (пустой поиск, пустая корзина, не найденный товар)
export function EmptyState({ title, children }) {
  return (
    <div className={styles.box}>
      <p className={styles.title}>{title}</p>
      {children}
    </div>
  );
}
