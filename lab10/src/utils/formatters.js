// Форматирование чисел через toLocaleString('ru-RU').
// Цены в DummyJSON указаны в долларах США.

export function formatPrice(value) {
  return value.toLocaleString('ru-RU', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
}

export function formatNumber(value) {
  return value.toLocaleString('ru-RU');
}

export function formatPercent(rate) {
  return rate.toLocaleString('ru-RU', { style: 'percent', maximumFractionDigits: 1 });
}

export function formatRating(value) {
  return value.toLocaleString('ru-RU', { minimumFractionDigits: 1, maximumFractionDigits: 1 });
}

// «3 товара», «5 товаров», «1 товар»
export function pluralize(count, [one, few, many]) {
  const mod10 = count % 10;
  const mod100 = count % 100;
  if (mod10 === 1 && mod100 !== 11) return one;
  if (mod10 >= 2 && mod10 <= 4 && (mod100 < 12 || mod100 > 14)) return few;
  return many;
}

// beauty → Beauty, home-decoration → Home decoration
export function formatCategory(slug) {
  const text = slug.replaceAll('-', ' ');
  return text.charAt(0).toUpperCase() + text.slice(1);
}
