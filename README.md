# «Корзинка» — интернет-магазин (Вариант 1)

Лабораторная работа №10. Итоговый проект: SPA-приложение на React.

Одностраничный интернет-магазин: каталог товаров загружается из публичного
REST API DummyJSON, есть живой поиск с debounce и отменой устаревших запросов,
фильтры по категории, цене и наличию, корзина с расчётом скидки и НДС
и форма оформления заказа с валидацией и поддержкой доступности (a11y).
Корзина и промокод сохраняются в localStorage и переживают перезагрузку (F5).

## Технологический стек

- React 19.3 + React DOM 19.3 (useState, useEffect, useMemo, createContext, useContext)
- react-router-dom 7.18 (BrowserRouter, Routes, Route, NavLink, Link, Outlet,
  useParams, useNavigate, useLocation, useSearchParams)
- Vite 8.4 + @vitejs/plugin-react 6.3
- JavaScript (ES2023+, без TypeScript)
- CSS Modules (*.module.css) + CSS-переменные (:root), CSS Grid, Flexbox, @media
- Fetch API + AbortController, localStorage
- oxlint 1.98 (npm run lint)

## Карта маршрутов и функционал

| Маршрут        | Страница      | Что умеет |
|----------------|---------------|-----------|
| `/`            | HomePage      | Каталог: живой поиск (useDebounce 300 мс + AbortController), фильтры «Категория», «Цена от/до» (валидация min <= max и неотрицательности), «Только в наличии». Фильтры хранятся в адресной строке (?q=&category=&min=&max=&stock=1). Счётчик «Найдено: N из M». |
| `/product/:id` | ProductPage   | Карточка товара: загрузка по id (useParams) с отменой запроса, кнопка «Назад» (useNavigate) возвращает в каталог с теми же фильтрами (state.from через useLocation). Несуществующий id → «Товар не найден». Добавление в корзину и +/- прямо на карточке. |
| `/cart`        | CartPage      | CRUD корзины: +/-, удаление позиции, очистка. Промокод SALE10 (−10 %), автоскидка 5 % от 500 $, НДС 20 %, итог — всё в useMemo. |
| `/checkout`    | CheckoutPage  | Форма OrderDraft (ФИО, e-mail, телефон, способ доставки, адрес, комментарий). noValidate, ошибки по touched/onBlur и onSubmit, фокус на первое ошибочное поле, комментарий с мягким лимитом 200 символов и счётчиком «145 / 200», aria-invalid, aria-describedby, role="alert". |
| `*`            | NotFoundPage  | Страница 404 со ссылкой на главную. |

Во всех состояниях загрузки показываются компоненты StatusView:
Loader (загрузка / данных ещё нет), ErrorState (ошибка + кнопка «Повторить»),
EmptyState (ничего не найдено, корзина пуста, товар не найден).
Битые и пустые картинки заменяются SVG-заглушкой public/placeholder.svg (onError).

Сущности:
- Product: { id, title, category, price, inStock, rating, image, description }
- CartItem: { productId, title, price, image, quantity }
- OrderDraft: { fullName, email, phone, address, deliveryType, comment }

## Структура проекта

```
src/
├── api/client.js            fetch-клиент DummyJSON: fetchProducts, fetchProductById,
│                            fetchCategories — все принимают AbortSignal
├── components/
│   ├── Layout/              каркас на CSS Grid (header / sidebar / main / footer),
│   │                        NavLink с подсветкой, Outlet, сводка корзины в <aside>
│   ├── FilterBar/           поиск и фильтры (управляемые поля)
│   ├── StatusView/          Loader, ErrorState, EmptyState
│   ├── ProductList/         сетка карточек на Flexbox
│   ├── ProductCard/         карточка товара в каталоге
│   ├── ProductImage/        <img> с SVG-заглушкой при onError
│   ├── StockBadge/          бейдж «В наличии / Нет в наличии»
│   ├── CartItemRow/         строка корзины (+/-, удалить)
│   ├── OrderSummary/        строки итогов: подытог, скидка, НДС, к оплате
│   ├── PromoForm/           ввод промокода
│   └── FormField/           подпись + поле + подсказка + ошибка (role="alert")
├── context/CartContext.jsx  CartProvider + useCartContext (CRUD, localStorage)
├── hooks/
│   ├── useDebounce.js       задержка значения (300 мс, clearTimeout в cleanup)
│   └── useAsync.js          загрузка с AbortController, статусы и retry
├── pages/                   HomePage, ProductPage, CartPage, CheckoutPage, NotFoundPage
├── utils/
│   ├── validators.js        чистые функции валидации фильтра цены, промокода, заказа
│   ├── calculations.js      фильтрация каталога, скидка, НДС, итоги корзины
│   └── formatters.js        toLocaleString('ru-RU'): цены, проценты, рейтинг
├── styles/variables.css     CSS-переменные (:root), reset, общие кнопки
├── App.jsx                  маршруты
└── main.jsx                 BrowserRouter + CartProvider
```

## Запуск

```
git clone <ссылка на репозиторий>
cd shop-spa
npm install
npm run dev        # http://localhost:5173
```

Файл .env не обязателен: DummyJSON работает без ключа. Чтобы сменить адрес API,
скопируйте .env.example в .env и измените VITE_API_BASE_URL.

Проверка перед сдачей:

```
npm run lint       # oxlint: 0 ошибок, 0 предупреждений
npm run build      # сборка в dist/
npm run preview    # просмотр собранной версии
```

## Источник данных и ограничения

- Данные: публичный REST API https://dummyjson.com (194 товара, 24 категории).
  Нужен интернет; без него появится ErrorState с кнопкой «Повторить».
- Цены в API указаны в долларах США, поэтому суммы выводятся в $ (формат ru-RU: «1 799,98 $»).
- Поиск идёт на сервере (/products/search?q=), а категория, цена и наличие
  фильтруются на клиенте в useMemo — так фильтры работают совместно с поиском.
- Заказ никуда не отправляется: после успешной проверки формы показывается
  номер заказа, а корзина очищается.
- Данные в localStorage: ключи `shop-cart` (корзина) и `shop-promo` (промокод).
  Сброс: кнопка «Очистить корзину» или в DevTools → Application → Local Storage
  удалить эти ключи (либо выполнить в консоли `localStorage.clear()`).
  Если JSON в `shop-cart` повреждён, приложение начнёт с пустой корзины.
