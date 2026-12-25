import { NavLink, Link } from 'react-router-dom';

// NavLink сам добавляет класс "active" к ссылке текущего маршрута.
// Атрибут end у "/" нужен, чтобы «Главная» не подсвечивалась на /search.
function Navbar() {
  return (
    <header className="navbar">
      <div className="navbar__inner">
        <Link to="/" className="navbar__logo">🎬 MovieSearch</Link>
        <nav className="navbar__links">
          <NavLink to="/" end className="navbar__link">Главная</NavLink>
          <NavLink to="/search" className="navbar__link">Поиск фильмов</NavLink>
        </nav>
      </div>
    </header>
  );
}

export default Navbar;
