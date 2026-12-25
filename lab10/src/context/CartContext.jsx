import { createContext, useContext, useEffect, useState } from 'react';

// Глобальное состояние корзины: CartItem { productId, title, price, image, quantity }.
// Доступно любому компоненту через useCartContext() — без prop drilling.

const STORAGE_KEY = 'shop-cart';
const PROMO_KEY = 'shop-promo';

const CartContext = createContext(null);

// Чтение из localStorage с защитой от битого JSON
function loadCart() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    console.warn('Корзина в localStorage повреждена — начинаем с пустой');
    return [];
  }
}

function loadPromo() {
  try {
    return localStorage.getItem(PROMO_KEY) ?? '';
  } catch {
    return '';
  }
}

export function CartProvider({ children }) {
  // Ленивая инициализация: loadCart вызывается один раз, а не на каждом рендере
  const [items, setItems] = useState(() => loadCart());
  const [promoCode, setPromoCode] = useState(() => loadPromo());

  // Синхронизация с localStorage после каждого изменения
  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
  }, [items]);

  useEffect(() => {
    localStorage.setItem(PROMO_KEY, promoCode);
  }, [promoCode]);

  // ---------- CRUD ----------

  function addToCart(product) {
    setItems((prev) => {
      const existing = prev.find((item) => item.productId === product.id);
      if (existing) {
        return prev.map((item) =>
          item.productId === product.id ? { ...item, quantity: item.quantity + 1 } : item,
        );
      }
      const newItem = {
        productId: product.id,
        title: product.title,
        price: product.price,
        image: product.image,
        quantity: 1,
      };
      return [...prev, newItem];
    });
  }

  function changeQuantity(productId, delta) {
    setItems((prev) =>
      prev
        .map((item) => (item.productId === productId ? { ...item, quantity: item.quantity + delta } : item))
        .filter((item) => item.quantity > 0), // при 0 позиция удаляется
    );
  }

  function removeFromCart(productId) {
    setItems((prev) => prev.filter((item) => item.productId !== productId));
  }

  function clearCart() {
    setItems([]);
    setPromoCode('');
  }

  function getQuantity(productId) {
    return items.find((item) => item.productId === productId)?.quantity ?? 0;
  }

  const value = {
    items,
    promoCode,
    applyPromoCode: setPromoCode,
    addToCart,
    changeQuantity,
    removeFromCart,
    clearCart,
    getQuantity,
  };

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

// Кастомный хук с проверкой, что компонент обёрнут в CartProvider
// eslint-disable-next-line react/only-export-components
export function useCartContext() {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error('useCartContext должен использоваться внутри <CartProvider>');
  }
  return context;
}
