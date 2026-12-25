Лабораторная работа №7: Маршрутизация в React
Развитие проекта «Поиск фильмов» (лаб. №6) с помощью React Router.

Требования к стеку
React 19 + Vite (JavaScript, без TypeScript);
react-router-dom v7 — клиентская маршрутизация;
oxlint — проверка кода (npm run lint);
OMDb API — ключ в переменной VITE_OMDB_API_KEY.

Запуск
1. Скопировать .env.example в .env и вписать свой ключ OMDb:
VITE_OMDB_API_KEY=ваш_ключ
2. Установить зависимости и запустить:
npm install
npm run dev
Открыть http://localhost:5173

Маршруты приложения
/              — HomePage: автоматическая подборка фильмов (?s=Marvel)
/search        — SearchPage: поиск, запрос хранится в адресе (?q=Matrix)
/movie/:id     — MovieDetailsPage: детали фильма по imdbID (?i=ID&plot=full)
*              — NotFoundPage: страница 404 для неизвестных адресов

Структура проекта
movie-search/
├── public/no-poster.svg          заглушка, если у фильма нет постера
└── src/
    ├── components/
    │   ├── Navbar.jsx            меню с NavLink (подсветка активного пункта)
    │   ├── MovieCard.jsx         карточка-ссылка Link на /movie/:id + state
    │   └── Spinner.jsx           индикатор загрузки
    ├── pages/
    │   ├── HomePage.jsx
    │   ├── SearchPage.jsx
    │   ├── MovieDetailsPage.jsx
    │   └── NotFoundPage.jsx
    ├── App.jsx                   Navbar + Routes (страницы через React.lazy)
    ├── main.jsx                  BrowserRouter
    └── index.css                 стили приложения

Что сделано по чек-листу
BrowserRouter в main.jsx, Routes в App.jsx — переходы без перезагрузки вкладки;
Navbar с NavLink: активный пункт подсвечивается (класс .active, у «/» атрибут end);
логика разделена: HomePage грузит подборку, SearchPage — поиск из старого App.jsx;
клик по MovieCard ведёт на /movie/:id, в state передаётся фильм для мгновенного предпросмотра;
MovieDetailsPage: useParams (id), useLocation (state.movie), useNavigate (кнопка «← Назад»);
полные данные всегда грузятся запросом ?i=imdbID&plot=full (после F5 state = null);
обрабатываются: загрузка, ошибка сети, неверный ключ, некорректный и несуществующий ID;
npm run lint — без ошибок и предупреждений, npm run build — успешно.

Дополнительные задания
1. useSearchParams — запрос синхронизирован с ?q=..., работает F5 и кнопки «Назад/Вперёд».
2. Страница 404 — маршрут path="*".
3. React.lazy + Suspense — каждая страница в отдельном чанке, пока грузится — спиннер.

Подсказки и частые ошибки
Используйте <Link to>, а не <a href> — иначе страница перезагрузится и состояние сбросится.
Без <BrowserRouter> любой хук роутера выбросит ошибку.
Не опирайтесь только на location.state — при прямой ссылке он равен null.
Для списка в OMDb используется ?s=, для деталей фильма — ?i=.
Файл .env не добавляйте в репозиторий (он в .gitignore).
