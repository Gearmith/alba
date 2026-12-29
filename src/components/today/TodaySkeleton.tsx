export function TodaySkeleton() {
  return (
    <div aria-busy="true" role="status" aria-label="Cargando tus hábitos">
      <div className="sky" aria-hidden="true">
        <div className="sky__day">
          <div className="sky__layer sky__layer--0" />
        </div>
        <div className="sky__night">
          <div className="sky__layer sky__layer--night" />
        </div>
        <div className="sky__ground" />
      </div>
      <div className="content" aria-hidden="true">
        <div className="sky-title">
          <div className="sky-title__bone" />
          <div className="sky-title__bone sky-title__bone--small" />
        </div>
        <div className="columns">
          <div className="today-main">
            <div className="week week--bones">
              {[0, 1, 2, 3, 4, 5, 6].map((i) => (
                <span key={i} className="bone bone--week" />
              ))}
            </div>
            <div className="panel panel--list">
              {[0, 1, 2, 3].map((i) => (
                <div key={i} className="habit-row habit-row--bones">
                  <span className="bone bone--ring" />
                  <span className="habit-row__text">
                    <span className="bone bone--name" />
                    <span className="bone bone--detail" />
                  </span>
                  <span className="bone bone--record" />
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
