// Чистые функции валидации фильтров и формы заказа.
// Каждая функция возвращает строку ошибки или '' (ошибки нет).

import { PROMO_CODES } from './calculations';

export const COMMENT_LIMIT = 200;

// ---------- Фильтр цены «от/до» ----------

// '' → null (граница не задана), иначе число
function parseBound(raw) {
  const text = String(raw).trim().replace(',', '.');
  if (text === '') return { value: null, error: '' };
  const value = Number(text);
  if (Number.isNaN(value)) return { value: null, error: 'Введите число' };
  if (value < 0) return { value: null, error: 'Цена не может быть отрицательной' };
  return { value, error: '' };
}

// Возвращает границы и ошибки; isValid = false → фильтр по цене не применяется
export function validatePriceRange(minRaw, maxRaw) {
  const min = parseBound(minRaw);
  const max = parseBound(maxRaw);
  let rangeError = '';
  if (!min.error && !max.error && min.value !== null && max.value !== null && min.value > max.value) {
    rangeError = 'Цена «от» не может быть больше цены «до»';
  }
  return {
    min: min.value,
    max: max.value,
    errors: { min: min.error, max: max.error, range: rangeError },
    isValid: !min.error && !max.error && !rangeError,
  };
}

// ---------- Промокод ----------

export function validatePromoCode(code) {
  const value = code.trim().toUpperCase();
  if (!value) return 'Введите промокод';
  if (!(value in PROMO_CODES)) return 'Такого промокода нет';
  return '';
}

// ---------- Форма оформления заказа (OrderDraft) ----------

export function validateFullName(value) {
  const text = value.trim();
  if (!text) return 'Укажите имя и фамилию';
  if (text.length < 3) return 'Минимум 3 символа';
  if (!/^[A-Za-zА-Яа-яЁё\s-]+$/.test(text)) return 'Только буквы, пробел и дефис';
  return '';
}

export function validateEmail(value) {
  const text = value.trim();
  if (!text) return 'Укажите e-mail';
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(text)) return 'Неверный формат e-mail (пример: name@mail.ru)';
  return '';
}

export function validatePhone(value) {
  const digits = value.replace(/\D/g, '');
  if (!digits) return 'Укажите телефон';
  if (digits.length !== 11) return 'Телефон должен содержать 11 цифр (+7 999 123-45-67)';
  return '';
}

export function validateAddress(value, deliveryType) {
  if (deliveryType === 'pickup') return ''; // для самовывоза адрес не нужен
  const text = value.trim();
  if (!text) return 'Укажите адрес доставки';
  if (text.length < 10) return 'Адрес слишком короткий (минимум 10 символов)';
  return '';
}

export function validateDeliveryType(value) {
  return value ? '' : 'Выберите способ доставки';
}

// Мягкий лимит: текст не обрезается, но с превышением форму не отправить
export function validateComment(value) {
  if (value.length > COMMENT_LIMIT) {
    return `Комментарий длиннее ${COMMENT_LIMIT} символов — сократите на ${value.length - COMMENT_LIMIT}`;
  }
  return '';
}

// Проверка всей формы: объект { поле: ошибка } только для полей с ошибками
export function validateOrder(order) {
  const errors = {
    fullName: validateFullName(order.fullName),
    email: validateEmail(order.email),
    phone: validatePhone(order.phone),
    address: validateAddress(order.address, order.deliveryType),
    deliveryType: validateDeliveryType(order.deliveryType),
    comment: validateComment(order.comment),
  };
  return Object.fromEntries(Object.entries(errors).filter(([, message]) => message));
}
