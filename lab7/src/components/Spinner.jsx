// Индикатор загрузки: используется в Suspense и на страницах при запросах к API
function Spinner({ text = 'Загрузка...' }) {
  return (
    <div className="spinner" role="status">
      <div className="spinner__circle" />
      <p className="spinner__text">{text}</p>
    </div>
  );
}

export default Spinner;
