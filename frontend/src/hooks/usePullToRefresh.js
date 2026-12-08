import { useEffect, useRef, useState } from "react";

const refreshDistance = 80;

function getScrollTop() {
  return Math.max(window.scrollY || 0, document.scrollingElement?.scrollTop || 0);
}

// Detecta el gesto de arrastrar hacia abajo, muestra su estado y recarga.
export default function usePullToRefresh(onRefresh) {
  const touchStart = useRef(null);
  const refreshRef = useRef(onRefresh);
  const isRefreshingRef = useRef(false);
  const [pullState, setPullState] = useState({
    isPulling: false,
    canRefresh: false,
    isRefreshing: false,
  });

  useEffect(() => {
    refreshRef.current = onRefresh;
  }, [onRefresh]);

  useEffect(() => {
    // Guarda la posición inicial del gesto táctil.
    const handleTouchStart = (event) => {
      touchStart.current = !isRefreshingRef.current && getScrollTop() <= 0 && event.touches.length === 1
        ? {
            x: event.touches[0].clientX,
            y: event.touches[0].clientY,
          }
        : null;
    };

    // Detecta si el gesto táctil cumple las condiciones de recarga.
    const handleTouchMove = (event) => {
      if (touchStart.current === null || event.touches.length !== 1) return;

      const distanceY = event.touches[0].clientY - touchStart.current.y;
      const distanceX = event.touches[0].clientX - touchStart.current.x;
      const isVerticalPull = distanceY > 0 && distanceY > Math.abs(distanceX) && getScrollTop() <= 0;

      if (isVerticalPull) {
        const canRefresh = distanceY >= refreshDistance;
        setPullState((current) => (
          current.isPulling && current.canRefresh === canRefresh
            ? current
            : { ...current, isPulling: true, canRefresh }
        ));
      } else {
        setPullState((current) => (
          current.isPulling ? { ...current, isPulling: false, canRefresh: false } : current
        ));
      }

      if (isVerticalPull && event.cancelable) {
        event.preventDefault();
      }
    };

    // Ejecuta la recarga si el gesto terminó tras superar el umbral.
    const handleTouchEnd = (event) => {
      if (touchStart.current === null) return;

      const endY = event.changedTouches[0]?.clientY;
      const endX = event.changedTouches[0]?.clientX;
      const distanceY = endY === undefined ? 0 : endY - touchStart.current.y;
      const distanceX = endX === undefined ? 0 : endX - touchStart.current.x;
      touchStart.current = null;
      setPullState((current) => ({ ...current, isPulling: false, canRefresh: false }));

      if (
        distanceY >= refreshDistance &&
        distanceY > Math.abs(distanceX) &&
        getScrollTop() <= 0 &&
        !isRefreshingRef.current
      ) {
        isRefreshingRef.current = true;
        setPullState({ isPulling: false, canRefresh: false, isRefreshing: true });
        Promise.resolve(refreshRef.current())
          .catch(() => undefined)
          .finally(() => {
            isRefreshingRef.current = false;
            setPullState({ isPulling: false, canRefresh: false, isRefreshing: false });
          });
      }
    };

    // Restablece el gesto cuando el navegador cancela el toque.
    const handleTouchCancel = () => {
      touchStart.current = null;
      setPullState((current) => ({ ...current, isPulling: false, canRefresh: false }));
    };

    window.addEventListener("touchstart", handleTouchStart, { passive: true });
    window.addEventListener("touchmove", handleTouchMove, { passive: false });
    window.addEventListener("touchend", handleTouchEnd, { passive: true });
    window.addEventListener("touchcancel", handleTouchCancel, { passive: true });

    return () => {
      window.removeEventListener("touchstart", handleTouchStart);
      window.removeEventListener("touchmove", handleTouchMove);
      window.removeEventListener("touchend", handleTouchEnd);
      window.removeEventListener("touchcancel", handleTouchCancel);
    };
  }, []);

  return pullState;
}
