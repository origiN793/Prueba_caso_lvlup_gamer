
document.addEventListener("DOMContentLoaded", function () {
  var boton = document.getElementById("boton-menu");
  var menu = document.getElementById("menu-principal");

  if (boton !== null) {
    boton.addEventListener("click", function () {
      menu.classList.toggle("activo");
    });
  }

  var elementoAno = document.getElementById("anio-actual");
  if (elementoAno !== null) {
    elementoAno.textContent = new Date().getFullYear();
  }
});
