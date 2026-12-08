import "./pullToRefreshIndicator.scss";

// Explica cuándo soltar y muestra el estado mientras se cargan noticias.
export default function PullToRefreshIndicator({ isPulling, canRefresh, isRefreshing }) {
  if (!isPulling && !isRefreshing) return null;

  const message = isRefreshing
    ? "Actualizando noticias…"
    : canRefresh
      ? "Suelta para actualizar"
      : "Tira hacia abajo para actualizar";

  return (
    <div className="pull-refresh-indicator" role="status" aria-live="polite">
      <span
        className={`pull-refresh-indicator__icon${isRefreshing ? " is-spinning" : ""}`}
        aria-hidden="true"
      >
        {isRefreshing ? "" : "↓"}
      </span>
      <span>{message}</span>
    </div>
  );
}
