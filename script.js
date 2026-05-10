/* ================================================
   Funcionalidades:
     1. Validación del formulario en tiempo real
     2. Validación al enviar (submit)
     3. Mostrar mensaje de éxito / ocultar formulario
     4. Animaciones de entrada (Intersection Observer)
   ================================================ */

"use strict";

/* ── Referencia al formulario y al mensaje de éxito ── */
const form       = document.getElementById("registroForm");
const successMsg = document.getElementById("successMsg");

/* ================================================
   1. CONFIGURACIÓN DE LAS REGLAS DE VALIDACIÓN
   ================================================ */
const campos = [
  {
    input: document.getElementById("nombre"),
    errorEl: document.getElementById("error-nombre"),
    validar(val) {
      if (!val) return "El nombre es obligatorio.";
      if (val.length < 3) return "Debe tener al menos 3 caracteres.";
      return "";
    }
  },
  {
    input: document.getElementById("email"),
    errorEl: document.getElementById("error-email"),
    validar(val) {
      if (!val) return "El correo electrónico es obligatorio.";
      /* Expresión regular básica para e-mail */
      const reEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!reEmail.test(val)) return "Ingresa un correo válido (ej: usuario@dominio.com).";
      return "";
    }
  },
  {
    input: document.getElementById("password"),
    errorEl: document.getElementById("error-password"),
    validar(val) {
      if (!val) return "La contraseña es obligatoria.";
      if (val.length < 8) return "La contraseña debe tener al menos 8 caracteres.";
      return "";
    }
  },
  {
    input: document.getElementById("edad"),
    errorEl: document.getElementById("error-edad"),
    validar(val) {
      if (!val) return "La edad es obligatoria.";
      const n = parseInt(val, 10);
      if (isNaN(n) || n < 15 || n > 100) return "Ingresa una edad entre 15 y 100 años.";
      return "";
    }
  },
  {
    input: document.getElementById("carrera"),
    errorEl: document.getElementById("error-carrera"),
    validar(val) {
      if (!val) return "Selecciona una carrera.";
      return "";
    }
  }
];

/* Campo especial: radio buttons de modalidad */
const modalidadErrorEl = document.getElementById("error-modalidad");

function validarModalidad() {
  const seleccionado = document.querySelector('input[name="modalidad"]:checked');
  if (!seleccionado) {
    modalidadErrorEl.textContent = "Selecciona una modalidad de estudio.";
    return false;
  }
  modalidadErrorEl.textContent = "";
  return true;
}

/* Campo especial: checkbox de términos */
const terminosInput   = document.getElementById("terminos");
const terminosErrorEl = document.getElementById("error-terminos");

function validarTerminos() {
  if (!terminosInput.checked) {
    terminosErrorEl.textContent = "Debes aceptar los términos y condiciones.";
    return false;
  }
  terminosErrorEl.textContent = "";
  return true;
}

/* ================================================
   2. FUNCIÓN DE VALIDACIÓN INDIVIDUAL
    (clase valid/invalid)
   ================================================ */
function validarCampo(campo) {
  const val    = campo.input.value.trim();
  const error  = campo.validar(val);

  campo.errorEl.textContent = error;

  if (error) {
    campo.input.classList.add("invalid");
    campo.input.classList.remove("valid");
    return false;
  } else {
    campo.input.classList.remove("invalid");
    campo.input.classList.add("valid");
    return true;
  }
}

/* ================================================
   3. VALIDACIÓN EN TIEMPO REAL (blur + input)
   ================================================ */
campos.forEach(campo => {
  campo.input.addEventListener("blur", () => validarCampo(campo));
  campo.input.addEventListener("input", () => {
    if (
      campo.input.classList.contains("invalid") ||
      campo.input.classList.contains("valid")
    ) {
      validarCampo(campo);
    }
  });
});

/* Validación en tiempo real del checkbox de términos */
terminosInput.addEventListener("change", validarTerminos);

/* ================================================
   4. ENVÍO DEL FORMULARIO
   ================================================ */
form.addEventListener("submit", function (e) {
  e.preventDefault(); // Evita la recarga de la página

  /* Validar todos los campos y recoger resultados */
  const resultadosCampos    = campos.map(c => validarCampo(c));
  const resultadoModalidad  = validarModalidad();
  const resultadoTerminos   = validarTerminos();

  const todoValido =
    resultadosCampos.every(r => r) &&
    resultadoModalidad &&
    resultadoTerminos;

  if (todoValido) {
    mostrarExito();
  } else {
    /* Desplazar hasta el primer campo con error */
    const primerError = document.querySelector(".invalid, .field-error:not(:empty)");
    if (primerError) {
      primerError.scrollIntoView({ behavior: "smooth", block: "center" });
    }
  }
});

/* ================================================
   5. MOSTRAR MENSAJE DE ÉXITO
   ================================================ */
function mostrarExito() {
  /* Animación de salida del formulario */
  form.style.transition = "opacity 0.4s ease, transform 0.4s ease";
  form.style.opacity    = "0";
  form.style.transform  = "translateY(-12px)";

  setTimeout(() => {
    form.hidden        = true;
    successMsg.hidden  = false;
    successMsg.classList.add("fade-in");

    /* Hacer scroll hasta el mensaje */
    successMsg.scrollIntoView({ behavior: "smooth", block: "center" });
  }, 400);
}

/* ================================================
   6. RESETEAR EL FORMULARIO
   ================================================ */
function resetForm() {
  /* Limpiar clases de validación */
  campos.forEach(campo => {
    campo.input.classList.remove("valid", "invalid");
    campo.errorEl.textContent = "";
    campo.input.value = "";
  });

  modalidadErrorEl.textContent  = "";
  terminosErrorEl.textContent   = "";

  /* Reset nativo (checkboxes, radios, textarea, select) */
  form.reset();

  /* Restaurar estilos del formulario */
  form.style.opacity   = "1";
  form.style.transform = "translateY(0)";

  /* Mostrar formulario y ocultar éxito */
  successMsg.hidden = true;
  form.hidden       = false;

  /* Scroll hasta el título del formulario */
  document.getElementById("registro").scrollIntoView({ behavior: "smooth" });
}

/* ================================================
   7. ANIMACIONES DE ENTRADA CON
      IntersectionObserver
   Las tarjetas de "nosotros" aparecen con una
   animación al entrar al viewport.
   ================================================ */
const tarjetas = document.querySelectorAll(".about-card");

const observer = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry, i) => {
      if (entry.isIntersecting) {
        /* Retardo escalonado para cada tarjeta */
        setTimeout(() => {
          entry.target.classList.add("fade-in");
          entry.target.style.opacity = "1";
        }, i * 120);
        observer.unobserve(entry.target);
      }
    });
  },
  { threshold: 0.15 }
);

/* Ocultar inicialmente las tarjetas para la animación */
tarjetas.forEach(tarjeta => {
  tarjeta.style.opacity = "0";
  observer.observe(tarjeta);
});

/* ================================================
   8. CONTADOR DE CARACTERES para el textarea
   ================================================ */
const textarea      = document.getElementById("mensaje");
const maxCaracteres = 500;

/* Crear y agregar el contador dinámicamente */
const contador      = document.createElement("span");
contador.className  = "field-error"; // reutilizamos el estilo para mostrar info
contador.style.color = "var(--clr-muted)";
contador.style.textAlign = "right";
contador.textContent = `0 / ${maxCaracteres} caracteres`;

textarea.parentElement.appendChild(contador);

textarea.addEventListener("input", () => {
  const largo = textarea.value.length;

  if (largo > maxCaracteres) {
    textarea.value = textarea.value.slice(0, maxCaracteres);
  }

  contador.textContent = `${Math.min(largo, maxCaracteres)} / ${maxCaracteres} caracteres`;

  /* Cambiar color cuando está casi lleno */
  contador.style.color = largo >= maxCaracteres * 0.9
    ? "var(--clr-error)"
    : "var(--clr-muted)";
});
