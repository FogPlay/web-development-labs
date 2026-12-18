// fetch-клиент для публичного REST API DummyJSON (https://dummyjson.com).
// Каждая функция принимает signal от AbortController, чтобы устаревший
// запрос можно было отменить (защита от race condition).

const BASE_URL = import.meta.env.VITE_API_BASE_URL || 'https://dummyjson.com';

// Поля, которые нужны приложению, — сервер не присылает лишнего
const FIELDS = 'id,title,category,price,stock,availabilityStatus,rating,thumbnail,description,brand';

// Ошибка запроса с HTTP-статусом (404 — «товар не найден»)
export class ApiError extends Error {
  constructor(message, status) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
  }
}

async function request(path, signal) {
  const response = await fetch(`${BASE_URL}${path}`, { signal });
  if (!response.ok) {
    throw new ApiError(`Ошибка сервера: ${response.status}`, response.status);
  }
  return response.json();
}

// Приводим ответ API к сущности Product приложения
function toProduct(raw) {
  return {
    id: raw.id,
    title: raw.title,
    category: raw.category,
    price: raw.price,
    inStock: raw.stock > 0 && raw.availabilityStatus !== 'Out of Stock',
    rating: raw.rating,
    image: raw.thumbnail || '',
    description: raw.description || '',
    brand: raw.brand || '',
  };
}

// Каталог: без запроса — все товары, с запросом — поиск по названию
export async function fetchProducts(query, signal) {
  const q = query.trim();
  const path = q
    ? `/products/search?q=${encodeURIComponent(q)}&limit=0&select=${FIELDS}`
    : `/products?limit=0&select=${FIELDS}`;
  const data = await request(path, signal);
  return data.products.map(toProduct);
}

// Один товар по id (для /product/:id)
export async function fetchProductById(id, signal) {
  const data = await request(`/products/${encodeURIComponent(id)}`, signal);
  return toProduct(data);
}

// Список категорий для фильтра
export async function fetchCategories(signal) {
  return request('/products/category-list', signal);
}
