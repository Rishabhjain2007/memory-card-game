const $ = (id) => document.getElementById(id);

const SYMBOLS = ["🍎", "🚀", "🐶", "⚽", "🎸", "🌈", "🍕", "🐢", "🎲", "🌻"];

let firstCard = null;
let locked = false;
let moves = 0;
let matches = 0;
let seconds = 0;
let timerId = null;
let flipBackId = null;

// Fisher-Yates shuffle
function shuffle(array) {
  for (let i = array.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [array[i], array[j]] = [array[j], array[i]];
  }
  return array;
}

// A lower number of moves is a better score
const bestKey = () => "memoryBest" + $("level").value;

function showBest() {
  const best = localStorage.getItem(bestKey());
  $("best").textContent = best ? best + " moves" : "-";
}

function startGame() {
  clearInterval(timerId);
  clearTimeout(flipBackId);
  timerId = null;
  firstCard = null;
  locked = false;
  moves = matches = seconds = 0;
  $("moves").textContent = 0;
  $("time").textContent = 0;
  $("message").textContent = "Find all the matching pairs!";
  $("board").innerHTML = "";

  const chosen = SYMBOLS.slice(0, Number($("level").value));
  shuffle([...chosen, ...chosen]).forEach(createCard);
  showBest();
}

function createCard(symbol) {
  const card = document.createElement("button");
  card.type = "button";
  card.className = "card";
  card.dataset.symbol = symbol;
  card.setAttribute("aria-label", "Hidden card");
  card.innerHTML = '<span class="inner"><span class="front">?</span><span class="back"></span></span>';
  card.querySelector(".back").textContent = symbol;
  card.addEventListener("click", () => flipCard(card));
  $("board").appendChild(card);
}

function startTimer() {
  if (timerId) return;
  timerId = setInterval(() => {
    seconds++;
    $("time").textContent = seconds;
  }, 1000);
}

function flipCard(card) {
  // Ignore clicks while checking, or on cards already open
  if (locked || card.classList.contains("flipped")) return;

  startTimer();
  card.classList.add("flipped");
  card.setAttribute("aria-label", card.dataset.symbol);

  if (!firstCard) {
    firstCard = card;
    return;
  }

  moves++;
  $("moves").textContent = moves;

  if (firstCard.dataset.symbol === card.dataset.symbol) {
    firstCard.classList.add("matched");
    card.classList.add("matched");
    firstCard = null;
    matches++;
    if (matches === Number($("level").value)) endGame();
  } else {
    locked = true;
    flipBackId = setTimeout(() => {
      [firstCard, card].forEach((c) => {
        c.classList.remove("flipped");
        c.setAttribute("aria-label", "Hidden card");
      });
      firstCard = null;
      locked = false;
    }, 800);
  }
}

function endGame() {
  clearInterval(timerId);
  const best = Number(localStorage.getItem(bestKey()));
  const isNewBest = !best || moves < best;
  if (isNewBest) localStorage.setItem(bestKey(), moves);
  showBest();
  $("message").textContent =
    `🎉 You won in ${moves} moves and ${seconds} seconds!${isNewBest ? " New best score!" : ""}`;
}

$("restart").addEventListener("click", startGame);
$("level").addEventListener("change", startGame);

startGame();
