
/* =====================================================
   CÁPSULA DE TIEMPO ❤️
   JAVASCRIPT COMPLETO

   PERSONALIZACIÓN:
   1. Cambia START_DATE por la fecha de aniversario.
   2. Edita los mensajes dentro de LETTERS.
   3. Coloca las fotografías en assets/.
   4. Coloca los audios en assets/.
   ===================================================== */

// ==========================================
// 1. FECHA DE INICIO DE LA RELACIÓN
// ==========================================

// FORMATO: AÑO-MES-DÍA
const START_DATE = "2024-12-18";


// ==========================================
// 2. CONTENIDO DE LAS CUATRO CARTAS
// ==========================================

const LETTERS = [

  {
    title: "Cuando me extrañes mucho",

    message: `Si estás leyendo esto, quisiera poder aparecer a tu lado y abrazarte muy fuerte.

Aunque hoy haya kilómetros entre nosotros, quiero que recuerdes que siempre estoy pensando en ti.

Cierra los ojitos un momento e imagina que te doy un beso en la frente.

Te amo, y cada día falta menos para volver a estar juntitos. ♡`,

    photo: "assets/foto1.jpg",
    audio: "assets/audio1.mp3",

    coupon: "Vale por una videollamada de peli"
  },

  {
    title: "Cuando estés triste",

    message: `Amor, respira un poquito.

No tienes que poder con todo al mismo tiempo.

Ojalá pudiera estar ahí para tomarte de la mano, escucharte y recordarte lo increíble que eres.

Este día difícil no define tu vida, y no tienes que atravesarlo a solas.

Aquí estoy para ti, siempre que me necesites. ♡`,

    photo: "assets/foto2.jpg",
    audio: "assets/audio2.mp3",

    coupon: "Vale por pedir tu comida favorita"
  },

  {
    title: "Cuando no puedas dormir",

    message: `Shhh... ya es hora de descansar, mi amor.

Imagina que estamos acostaditos, que te abrazo por detrás y te doy un besito de buenas noches.

Deja los pendientes para mañana; por ahora solo descansa.

Ojalá esta cartita te acompañe hasta que te quedes dormida.

Sueña bonito. ♡`,

    photo: "assets/foto3.jpg",
    audio: "assets/audio3.mp3",

    coupon: "Vale por una noche de juegos"
  },

  {
    title: "Cuando quieras reírte",

    message: `AVISO IMPORTANTE:

Este mensaje contiene una cantidad exagerada de amor y una probabilidad del 99.9% de que tu novio diga alguna tontería.

Si no te has reído todavía, imagíname intentando hacerte reír con mi peor chiste.

Y si tampoco funciona... te debo una sesión completa de payasadas.

¡Te amo, risueña! ♡`,

    photo: "assets/foto4.jpg",
    audio: "assets/audio4.mp3",

    coupon: "Vale por un abrazo enorme cuando nos veamos"
  }

];


// ==========================================
// 3. ELEMENTOS HTML
// ==========================================

const grid = document.getElementById("envelopes-grid");

const overlay = document.getElementById("letter-overlay");
const modal = document.getElementById("letter-modal");

const catStage = document.getElementById("cat-stage");
const cat = document.getElementById("ragdoll");

const closeButton = document.getElementById("close-letter");
const backButton = document.getElementById("back-link");

const redeemButton = document.getElementById("redeem-button");
const redeemMessage = document.getElementById("redeem-message");

const photo = document.getElementById("letter-photo");
const photoFallback = document.getElementById("photo-fallback");

const audio = document.getElementById("letter-audio");
const audioWrap = document.getElementById("audio-wrap");

let activeLetter = null;
let lastFocusedElement = null;

let walkTimer;
let tapTimer;
let blinkTimer;


// ==========================================
// 4. ALMACENAMIENTO LOCAL
// ==========================================

// Guarda los cupones canjeados en el navegador.

function storageGet(key) {
  try {
    return localStorage.getItem(key);
  } catch (error) {
    console.warn("No se pudo leer el almacenamiento.", error);
    return null;
  }
}

function storageSet(key, value) {
  try {
    localStorage.setItem(key, value);
    return true;
  } catch (error) {
    console.warn("No se pudo guardar el almacenamiento.", error);
    return false;
  }
}

function isRedeemed(index) {
  return storageGet(`capsula-cupon-${index}`) === "true";
}


// ==========================================
// 5. CONTADOR DE ANIVERSARIO
// ==========================================

function updateTogetherCounter() {

  const counter = document.getElementById("together-counter");

  const start = new Date(`${START_DATE}T00:00:00`);
  const now = new Date();

  if (Number.isNaN(start.getTime()) || start > now) {
    counter.textContent = "Cada día, contigo ♡";
    return;
  }

  let years = now.getFullYear() - start.getFullYear();
  let months = now.getMonth() - start.getMonth();
  let days = now.getDate() - start.getDate();

  if (days < 0) {
    months--;

    const previousMonth = new Date(
      now.getFullYear(),
      now.getMonth(),
      0
    );

    days += previousMonth.getDate();
  }

  if (months < 0) {
    years--;
    months += 12;
  }

  const parts = [];

  if (years > 0) {
    parts.push(`${years} ${years === 1 ? "año" : "años"}`);
  }

  if (months > 0) {
    parts.push(`${months} ${months === 1 ? "mes" : "meses"}`);
  }

  if (days > 0 || parts.length === 0) {
    parts.push(`${days} ${days === 1 ? "día" : "días"}`);
  }

  counter.textContent = `${parts.join(", ")} juntos ♡`;
}


// ==========================================
// 6. ESTADO DEL CUPÓN
// ==========================================

function setRedeemButtonState() {

  const redeemed = isRedeemed(activeLetter);

  redeemButton.textContent = redeemed
    ? "✓ Vale canjeado"
    : "Canjear vale";

  redeemButton.classList.toggle("redeemed", redeemed);

  redeemButton.disabled = redeemed;

  // Mostrar el mensaje secreto si ya fue canjeado.
  redeemMessage.hidden = !redeemed;
}


// ==========================================
// 7. ANIMACIÓN DEL GATITO
// ==========================================

function clearCatAnimation() {

  clearTimeout(walkTimer);
  clearTimeout(tapTimer);

  catStage.classList.remove("walking", "tap");

  catStage.style.removeProperty("--walk-x");
}


function animateCatToEnvelope(button, callback) {

  clearCatAnimation();

  const catRect = catStage.getBoundingClientRect();
  const envelopeRect = button.getBoundingClientRect();

  const catCenter = catRect.left + catRect.width / 2;
  const envelopeCenter = envelopeRect.left + envelopeRect.width / 2;

  const maxTravel = window.innerWidth * 0.34;

  const distance = Math.max(
    -maxTravel,
    Math.min(maxTravel, envelopeCenter - catCenter)
  );

  catStage.style.setProperty("--walk-x", `${distance}px`);

  catStage.classList.add("walking");

  // El gatito camina hacia el sobre.
  walkTimer = setTimeout(() => {

    catStage.classList.remove("walking");

    // Toca el sobre con su patita.
    catStage.classList.add("tap");

    tapTimer = setTimeout(() => {

      catStage.classList.remove("tap");

      catStage.style.setProperty("--walk-x", "0px");

      callback();

    }, 420);

  }, 650);
}


// ==========================================
// 8. CARGAR FOTOGRAFÍAS
// ==========================================

function showPhoto(path) {

  photo.hidden = true;
  photo.removeAttribute("src");

  photoFallback.hidden = false;

  if (!path) return;

  photo.onload = () => {

    photo.hidden = false;

    photoFallback.hidden = true;

  };

  photo.onerror = () => {

    photo.hidden = true;

    photoFallback.hidden = false;

    photo.removeAttribute("src");

  };

  photo.src = path;
}


// ==========================================
// 9. CARGAR AUDIOS
// ==========================================

function showAudio(path) {

  audio.pause();

  audio.removeAttribute("src");

  audioWrap.hidden = true;

  if (!path) return;

  const onReady = () => {

    audioWrap.hidden = false;

    audio.removeEventListener("canplay", onReady);
    audio.removeEventListener("error", onError);

  };

  const onError = () => {

    audioWrap.hidden = true;

    audio.removeEventListener("canplay", onReady);
    audio.removeEventListener("error", onError);

  };

  audio.addEventListener("canplay", onReady);
  audio.addEventListener("error", onError);

  audio.src = path;

  audio.load();
}


// ==========================================
// 10. ABRIR UNA CARTA
// ==========================================

function openLetter(index, sourceButton) {

  const letter = LETTERS[index];

  if (!letter) return;

  activeLetter = index;

  lastFocusedElement = sourceButton;

  document.getElementById("letter-kicker").textContent =
    `CARTA ${String(index + 1).padStart(2, "0")} · SOLO PARA TI`;

  document.getElementById("letter-heading").textContent =
    letter.title;

  document.getElementById("letter-message").textContent =
    letter.message;

  document.getElementById("coupon-title").textContent =
    letter.coupon;

  showPhoto(letter.photo);

  showAudio(letter.audio);

  setRedeemButtonState();

  overlay.classList.add("open");

  overlay.setAttribute("aria-hidden", "false");

  document.body.classList.add("modal-open");

  modal.scrollTop = 0;

  closeButton.focus();
}


// ==========================================
// 11. CERRAR UNA CARTA
// ==========================================

function closeLetter() {

  if (!overlay.classList.contains("open")) return;

  overlay.classList.remove("open");

  overlay.setAttribute("aria-hidden", "true");

  document.body.classList.remove("modal-open");

  audio.pause();

  activeLetter = null;

  if (
    lastFocusedElement &&
    document.contains(lastFocusedElement)
  ) {
    lastFocusedElement.focus();
  }
}


// ==========================================
// 12. SELECCIONAR SOBRES
// ==========================================

grid.addEventListener("click", (event) => {

  const button = event.target.closest(".envelope-card");

  if (!button) return;

  const index = Number(button.dataset.letter);

  if (!Number.isInteger(index)) return;

  if (!LETTERS[index]) return;

  animateCatToEnvelope(button, () => {

    openLetter(index, button);

  });

});


// ==========================================
// 13. CANJEAR CUPONES
// ==========================================

redeemButton.addEventListener("click", () => {

  if (activeLetter === null) return;

  if (isRedeemed(activeLetter)) return;

  const saved = storageSet(
    `capsula-cupon-${activeLetter}`,
    "true"
  );

  // Actualizar botón y mensaje.
  redeemButton.textContent = "✓ Vale canjeado";

  redeemButton.classList.add("redeemed");

  redeemButton.disabled = true;

  redeemMessage.hidden = false;

  if (!saved) {
    console.warn(
      "El navegador no permitió guardar permanentemente el cupón."
    );
  }

});


// ==========================================
// 14. BOTONES DE CIERRE
// ==========================================

closeButton.addEventListener("click", closeLetter);

backButton.addEventListener("click", closeLetter);


// Cerrar tocando fuera de la carta.

overlay.addEventListener("click", (event) => {

  if (event.target === overlay) {
    closeLetter();
  }

});


// ==========================================
// 15. TECLA ESCAPE Y ACCESIBILIDAD
// ==========================================

document.addEventListener("keydown", (event) => {

  if (!overlay.classList.contains("open")) return;

  if (event.key === "Escape") {

    closeLetter();

    return;

  }

  if (event.key === "Tab") {

    const focusable = modal.querySelectorAll(
      'button:not([disabled]), audio[controls], [tabindex]:not([tabindex="-1"])'
    );

    const items = Array.from(focusable).filter(
      item => item.offsetParent !== null
    );

    if (!items.length) return;

    const first = items[0];
    const last = items[items.length - 1];

    if (
      event.shiftKey &&
      document.activeElement === first
    ) {

      event.preventDefault();

      last.focus();

    } else if (
      !event.shiftKey &&
      document.activeElement === last
    ) {

      event.preventDefault();

      first.focus();

    }

  }

});


// ==========================================
// 16. PARPADEO DEL GATITO
// ==========================================

function blink() {

  cat.classList.add("blink");

  setTimeout(() => {

    cat.classList.remove("blink");

  }, 180);

}


function scheduleBlink() {

  clearTimeout(blinkTimer);

  const nextBlink = 2800 + Math.random() * 2600;

  blinkTimer = setTimeout(() => {

    blink();

    scheduleBlink();

  }, nextBlink);

}


// ==========================================
// 17. INICIAR APLICACIÓN
// ==========================================

updateTogetherCounter();

scheduleBlink();

console.log("♡ Cápsula de Tiempo iniciada correctamente.");
