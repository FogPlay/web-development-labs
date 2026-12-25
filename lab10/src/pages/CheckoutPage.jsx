import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import FormField from '../components/FormField/FormField';
import OrderSummary from '../components/OrderSummary/OrderSummary';
import { EmptyState } from '../components/StatusView/StatusView';
import { useCartContext } from '../context/CartContext';
import { calcCartTotals } from '../utils/calculations';
import { formatPrice } from '../utils/formatters';
import { COMMENT_LIMIT, validateOrder } from '../utils/validators';
import formStyles from './CheckoutPage.module.css';
import styles from './Page.module.css';

// Черновик заказа — OrderDraft
const EMPTY_ORDER = {
  fullName: '',
  email: '',
  phone: '',
  address: '',
  deliveryType: 'courier',
  comment: '',
};

const DELIVERY_OPTIONS = [
  { value: 'courier', label: 'Курьером' },
  { value: 'post', label: 'Почтой России' },
  { value: 'pickup', label: 'Самовывоз из пункта выдачи' },
];

// Порядок полей — для фокуса на первом ошибочном поле
const FIELD_ORDER = ['fullName', 'email', 'phone', 'deliveryType', 'address', 'comment'];

export default function CheckoutPage() {
  const { items, promoCode, clearCart } = useCartContext();
  const [order, setOrder] = useState(EMPTY_ORDER);
  const [touched, setTouched] = useState({});
  const [submitted, setSubmitted] = useState(false);
  const [placedOrder, setPlacedOrder] = useState(null);

  const totals = useMemo(() => calcCartTotals(items, promoCode), [items, promoCode]);
  // Ошибки — производные данные от order, отдельный useState не нужен
  const errors = useMemo(() => validateOrder(order), [order]);

  // Ошибку поля показываем после потери фокуса или попытки отправки.
  // Превышение лимита комментария видно сразу при вводе.
  function visibleError(name) {
    if (name === 'comment' && order.comment.length > COMMENT_LIMIT) return errors.comment;
    return touched[name] || submitted ? errors[name] : '';
  }

  // Общие атрибуты для управляемого поля (value + onChange + onBlur + aria)
  function fieldProps(name) {
    const error = visibleError(name);
    return {
      id: name,
      name,
      value: order[name],
      onChange: (event) => setOrder((prev) => ({ ...prev, [name]: event.target.value })),
      onBlur: () => setTouched((prev) => ({ ...prev, [name]: true })),
      'aria-invalid': Boolean(error),
      'aria-describedby': error ? `${name}-error` : undefined,
    };
  }

  function handleSubmit(event) {
    event.preventDefault();
    setSubmitted(true);

    const firstInvalid = FIELD_ORDER.find((name) => errors[name]);
    if (firstInvalid) {
      document.getElementById(firstInvalid)?.focus();
      return;
    }

    // Заказ «отправлен»: показываем номер и итог, корзину очищаем
    setPlacedOrder({
      number: Date.now().toString().slice(-6),
      name: order.fullName.trim(),
      email: order.email.trim(),
      total: totals.total,
    });
    clearCart();
    setOrder(EMPTY_ORDER);
    setTouched({});
    setSubmitted(false);
  }

  if (placedOrder) {
    return (
      <section className={styles.panel} aria-labelledby="success-title">
        <h1 id="success-title">Заказ №{placedOrder.number} оформлен 🎉</h1>
        <p role="status">
          {placedOrder.name}, спасибо за покупку! Сумма к оплате: <strong>{formatPrice(placedOrder.total)}</strong>.
          Подтверждение придёт на {placedOrder.email}.
        </p>
        <p>
          <Link to="/" className="btn">
            Вернуться в каталог
          </Link>
        </p>
      </section>
    );
  }

  if (items.length === 0) {
    return (
      <section aria-labelledby="checkout-title">
        <div className={styles.heading}>
          <h1 id="checkout-title">Оформление заказа</h1>
        </div>
        <EmptyState title="В корзине нет товаров">
          <p>Чтобы оформить заказ, добавьте что-нибудь из каталога.</p>
          <Link to="/" className="btn">
            Перейти в каталог
          </Link>
        </EmptyState>
      </section>
    );
  }

  const commentLength = order.comment.length;
  const counterClass =
    commentLength > COMMENT_LIMIT
      ? formStyles.over
      : commentLength >= COMMENT_LIMIT - 20
        ? formStyles.near
        : '';
  const errorCount = Object.keys(errors).length;
  const isPickup = order.deliveryType === 'pickup';

  return (
    <section aria-labelledby="checkout-title">
      <div className={styles.heading}>
        <h1 id="checkout-title">Оформление заказа</h1>
      </div>

      <div className={styles.cart}>
        <form className={`${styles.panel} ${formStyles.form}`} onSubmit={handleSubmit} noValidate>
          {submitted && errorCount > 0 && (
            <p className={formStyles.summaryError} role="alert">
              Исправьте ошибки в форме: {errorCount}
            </p>
          )}

          <fieldset className={formStyles.group}>
            <legend>Покупатель</legend>
            <FormField id="fullName" label="Имя и фамилия" required error={visibleError('fullName')}>
              <input type="text" autoComplete="name" placeholder="Иван Петров" {...fieldProps('fullName')} />
            </FormField>

            <div className={formStyles.row}>
              <FormField id="email" label="E-mail" required error={visibleError('email')}>
                <input type="email" autoComplete="email" placeholder="name@mail.ru" {...fieldProps('email')} />
              </FormField>
              <FormField id="phone" label="Телефон" required error={visibleError('phone')}>
                <input type="tel" autoComplete="tel" placeholder="+7 999 123-45-67" {...fieldProps('phone')} />
              </FormField>
            </div>
          </fieldset>

          <fieldset className={formStyles.group}>
            <legend>Доставка</legend>
            <FormField id="deliveryType" label="Способ доставки" required error={visibleError('deliveryType')}>
              <select {...fieldProps('deliveryType')}>
                {DELIVERY_OPTIONS.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </FormField>

            <FormField
              id="address"
              label="Адрес доставки"
              required={!isPickup}
              error={visibleError('address')}
              hint={isPickup ? 'Для самовывоза адрес не нужен' : ''}
            >
              <input
                type="text"
                autoComplete="street-address"
                placeholder="г. Омск, ул. Ленина, д. 1, кв. 1"
                disabled={isPickup}
                {...fieldProps('address')}
              />
            </FormField>
          </fieldset>

          <FormField id="comment" label="Комментарий к заказу" error={visibleError('comment')}>
            <textarea
              placeholder="Например, позвонить за час до доставки"
              {...fieldProps('comment')}
              aria-describedby={['comment-counter', visibleError('comment') && 'comment-error']
                .filter(Boolean)
                .join(' ')}
            />
          </FormField>
          <p id="comment-counter" className={`${formStyles.counter} ${counterClass}`} aria-live="polite">
            {commentLength} / {COMMENT_LIMIT}
          </p>

          <button type="submit" className="btn">
            Подтвердить заказ на {formatPrice(totals.total)}
          </button>
        </form>

        <div className={styles.cartSide}>
          <OrderSummary totals={totals} title="Ваш заказ">
            <Link to="/cart" className="btn btn-secondary">
              Изменить корзину
            </Link>
          </OrderSummary>
        </div>
      </div>
    </section>
  );
}
