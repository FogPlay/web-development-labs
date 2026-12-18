// Чистые функции расчётов: фильтрация каталога и итоги корзины.
// Вызываются внутри useMemo в компонентах.

export const VAT_RATE = 0.2; // НДС 20 %
export const AUTO_DISCOUNT_THRESHOLD = 500; // порог автоскидки, $
export const AUTO_DISCOUNT_RATE = 0.05; // 5 % от порога
export const PROMO_CODES = { SALE10: 0.1 }; // промокод — 10 %

const round2 = (value) => Math.round(value * 100) / 100;

// Комбинированная фильтрация: категория + цена «от/до» + «Только в наличии».
// priceRange применяется, только если он прошёл валидацию.
export function filterProducts(products, { category, inStockOnly, priceRange }) {
  return products.filter((product) => {
    if (category && product.category !== category) return false;
    if (inStockOnly && !product.inStock) return false;
    if (priceRange.min !== null && product.price < priceRange.min) return false;
    if (priceRange.max !== null && product.price > priceRange.max) return false;
    return true;
  });
}

// Скидка: берётся бо́льшая из автоскидки (от порога) и скидки по промокоду
export function getDiscountRate(subtotal, promoCode) {
  const autoRate = subtotal >= AUTO_DISCOUNT_THRESHOLD ? AUTO_DISCOUNT_RATE : 0;
  const promoRate = PROMO_CODES[promoCode] ?? 0;
  return Math.max(autoRate, promoRate);
}

// Итоги корзины: подытог → скидка → НДС сверху → итог
export function calcCartTotals(items, promoCode = '') {
  const itemsCount = items.reduce((sum, item) => sum + item.quantity, 0);
  const subtotal = round2(items.reduce((sum, item) => sum + item.price * item.quantity, 0));
  const discountRate = getDiscountRate(subtotal, promoCode);
  const discount = round2(subtotal * discountRate);
  const vat = round2((subtotal - discount) * VAT_RATE);
  const total = round2(subtotal - discount + vat);

  return { itemsCount, subtotal, discountRate, discount, vatRate: VAT_RATE, vat, total };
}
