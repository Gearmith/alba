export function ProgressSkeleton() {
  return (
    <div className="content page" aria-busy="true">
      <h1 className="screen-title">Progreso</h1>
      <p className="visually-hidden" role="status">
        Cargando tu progreso
      </p>
      <div className="columns" aria-hidden="true">
        <div className="panel progress-month--bones">
          <div className="bone bone--month" />
          <div className="month-grid month-grid--bones">
            {Array.from({ length: 31 }, (_, i) => (
              <span key={i} className="bone bone--day" />
            ))}
          </div>
        </div>
        <div className="panel streaks streaks--bones">
          <span className="bone bone--streak" />
          <span className="bone bone--streak" />
        </div>
      </div>
    </div>
  );
}
