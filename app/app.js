function iniciarGaleriaHome() {
  const imagenHome = document.querySelector(".home__image");

  if (!imagenHome) return;

  // VARIABLES

  const velocidadNormal = 1800;
  const velocidadRapida = 200;

  const movimientoReducido = window.matchMedia(
    "(prefers-reduced-motion: reduce)"
  );

  const imagenes = Array.from({ length: 8 }, (_, i) => {
    const imagen = new Image();

    imagen.src = `assets/img/home/home_${String(i + 1).padStart(2, "0")}.jpg`;

    return imagen;
  });

  let indice = 6;
  let temporizador;
  let ultimoCambio = performance.now();

  // FUNCIONES

  function programarCambio() {
    clearTimeout(temporizador);

    if (!document.hidden && !movimientoReducido.matches) {
      temporizador = setTimeout(cambiarImagen, velocidadNormal);
    }
  }

  function cambiarImagen() {
    for (let i = 1; i < imagenes.length; i++) {
      const siguiente = (indice + i) % imagenes.length;
      const imagen = imagenes[siguiente];

      if (imagen.complete && imagen.naturalWidth > 0) {
        indice = siguiente;
        imagenHome.src = imagen.src;
        ultimoCambio = performance.now();
        break;
      }
    }

    programarCambio();
  }

  // EVENTOS

  imagenHome.addEventListener("pointermove", () => {
    const tiempo = performance.now() - ultimoCambio;

    if (!movimientoReducido.matches && tiempo >= velocidadRapida) {
      cambiarImagen();
    }
  });

  document.addEventListener("visibilitychange", programarCambio);

  movimientoReducido.addEventListener("change", programarCambio);

  // INICIALIZACIÓN

  programarCambio();
}

iniciarGaleriaHome();