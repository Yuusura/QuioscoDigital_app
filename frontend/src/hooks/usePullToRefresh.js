import { useEffect, useRef } from "react";

const refreshDistance = 80;

// Detecta el gesto de arrastrar hacia abajo y ejecuta la recarga.
export default function usePullToRefresh(onRefresh) {
  const touchStart = useRef(null);
  const refreshRef = useRef(onRefresh);

  useEffect(() => {
    refreshRef.current = onRefresh;
  }, [onRefresh]);

  useEffect(() => {
    // Guarda la posición inicial del gesto táctil.
    const handleTouchStart = (event) => {
      touchStart.current = window.scrollY <= 0 && event.touches.length === 1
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
      if (distanceY > Math.abs(distanceX) && window.scrollY <= 0 && event.cancelable) {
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

      if (
        distanceY >= refreshDistance &&
        distanceY > Math.abs(distanceX) &&
        window.scrollY <= 0
      ) {
        refreshRef.current();
      }
    };

    // Restablece el gesto cuando el navegador cancela el toque.
    const handleTouchCancel = () => {
      touchStart.current = null;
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
}
