import styles from './FormField.module.css';

// Обёртка поля формы: подпись, само поле (children), подсказка и ошибка.
// id ошибки = `${id}-error` — на него ссылается aria-describedby поля.
export default function FormField({ id, label, required = false, error, hint, children }) {
  return (
    <div className={styles.field}>
      <label htmlFor={id} className={styles.label}>
        {label}
        {required && (
          <span className={styles.required} aria-hidden="true">
            {' '}
            *
          </span>
        )}
      </label>
      {children}
      {hint && (
        <p id={`${id}-hint`} className={styles.hint}>
          {hint}
        </p>
      )}
      {error && (
        <p id={`${id}-error`} className={styles.error} role="alert">
          {error}
        </p>
      )}
    </div>
  );
}
