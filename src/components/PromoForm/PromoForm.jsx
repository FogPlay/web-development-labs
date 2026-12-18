import { useState } from 'react';
import { useCartContext } from '../../context/CartContext';
import { validatePromoCode } from '../../utils/validators';
import styles from './PromoForm.module.css';

// Ввод промокода (SALE10 — скидка 10 %)
export default function PromoForm() {
  const { promoCode, applyPromoCode } = useCartContext();
  const [code, setCode] = useState('');
  const [error, setError] = useState('');

  function handleSubmit(event) {
    event.preventDefault();
    const message = validatePromoCode(code);
    setError(message);
    if (!message) {
      applyPromoCode(code.trim().toUpperCase());
      setCode('');
    }
  }

  if (promoCode) {
    return (
      <div className={styles.applied}>
        <p>
          Промокод <strong>{promoCode}</strong> применён
        </p>
        <button type="button" className="btn btn-secondary" onClick={() => applyPromoCode('')}>
          Отменить
        </button>
      </div>
    );
  }

  return (
    <form className={styles.form} onSubmit={handleSubmit} noValidate>
      <label htmlFor="promo">Промокод</label>
      <div className={styles.row}>
        <input
          id="promo"
          value={code}
          onChange={(event) => {
            setCode(event.target.value);
            setError('');
          }}
          placeholder="SALE10"
          aria-invalid={Boolean(error)}
          aria-describedby={error ? 'promo-error' : undefined}
        />
        <button type="submit" className="btn btn-secondary">
          Применить
        </button>
      </div>
      {error && (
        <p id="promo-error" className={styles.error} role="alert">
          {error}
        </p>
      )}
    </form>
  );
}
