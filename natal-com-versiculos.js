const verses = [
  {
    reference: "Filipenses 4:13",
    text: "Posso todas as coisas naquele que me fortalece."
  },
  {
    reference: "Isaías 40:29-31",
    text: "Dá força ao cansado, e multiplica as forças ao que não tem nenhum vigor. Os jovens se cansarão e se fatigarão, e os moços certamente cairão; mas os que esperam no Senhor renovarão as forças, subirão com asas como águias; correrão e não se cansarão; caminharão, e não se fatigarão."
  },
  {
    reference: "Gálatas 6:9",
    text: "E não nos cansemos de fazer o bem, porque a seu tempo ceifaremos, se não houvermos desfalecido."
  },
  {
    reference: "Josué 1:9",
    text: "Não to mandei eu? Esforça-te, e tem bom ânimo; não pasmes, nem te espantes, porque o Senhor teu Deus é contigo, por onde quer que andares."
  },
  {
    reference: "Provérbios 3:5-6",
    text: "Confia no Senhor de todo o teu coração, e não te estribes no teu próprio entendimento. Reconhece-o em todos os teus caminhos, e ele endireitará as tuas veredas."
  },
  {
    reference: "Filipenses 4:6-7",
    text: "Não estejais inquietos por coisa alguma; antes as vossas petições sejam em tudo conhecidas diante de Deus pela oração e súplicas, com ação de graças. E a paz de Deus, que excede todo o entendimento, guardará os vossos corações e os vossos sentimentos em Cristo Jesus."
  },
  {
    reference: "Jeremias 29:11",
    text: "Porque eu bem sei os pensamentos que penso de vós, diz o Senhor; pensamentos de paz, e não de mal, para vos dar o fim que esperais."
  },
  {
    reference: "Romanos 8:28",
    text: "E sabemos que todas as coisas contribuem juntamente para o bem daqueles que amam a Deus, daqueles que são chamados por seu decreto."
  },
  {
    reference: "Provérbios 16:3",
    text: "Confia ao Senhor as tuas obras, e teus pensamentos serão estabelecidos."
  },
  {
    reference: "Salmos 30:5",
    text: "Porque a sua ira dura só um momento; no seu favor está a vida. O choro pode durar uma noite, mas a alegria vem pela manhã."
  },
  {
    reference: "Isaías 61:7",
    text: "Em lugar da vossa vergonha tereis dupla honra; e em lugar da afronta exultareis na vossa parte; por isso na sua terra possuirão o dobro, e terão perpétua alegria."
  }
];

const verseList = document.querySelector("#verse-list");
const versePanel = document.querySelector(".verse-panel");
const treeStage = document.querySelector("#tree-stage");
const ornamentLayer = document.querySelector("#ornament-layer");
const spots = Array.from(document.querySelectorAll(".tree-spot"));
const progressCount = document.querySelector("#progress-count");
const instructions = document.querySelector("#instructions");
const finalMessage = document.querySelector("#final-message");
const resetButton = document.querySelector("#reset-button");

if (!(verseList instanceof HTMLElement)
  || !(versePanel instanceof HTMLElement)
  || !(treeStage instanceof HTMLElement)
  || !(ornamentLayer instanceof HTMLElement)
  || spots.length !== verses.length
  || !(progressCount instanceof HTMLElement)
  || !(instructions instanceof HTMLElement)
  || !(finalMessage instanceof HTMLElement)
  || !(resetButton instanceof HTMLButtonElement)) {
  throw new Error("Não foi possível inicializar a árvore de versículos.");
}

const verseButtons = verses.map((verse, index) => {
  const button = document.createElement("button");
  button.type = "button";
  button.className = "verse-card";
  button.dataset.verse = String(index);

  const reference = document.createElement("span");
  reference.className = "verse-reference";
  reference.textContent = verse.reference;
  button.append(reference);
  verseList.append(button);
  return button;
});

const placedVerses = new Map();
let selectedVerse = null;
let activePointer = null;
let dragGhost = null;
let suppressNextClick = false;
const floatingCards = window.matchMedia("(max-width: 760px)");

function updateVerseLayout() {
  if (floatingCards.matches) {
    if (verseList.parentElement !== ornamentLayer) {
      ornamentLayer.append(verseList);
    }
    verseList.classList.add("is-floating");
    return;
  }

  if (verseList.parentElement !== versePanel) {
    versePanel.insertBefore(verseList, resetButton);
  }
  verseList.classList.remove("is-floating");
}

updateVerseLayout();
floatingCards.addEventListener("change", updateVerseLayout);

function setSelectedVerse(index) {
  selectedVerse = index;
  verseButtons.forEach((button, buttonIndex) => {
    button.classList.toggle("is-selected", buttonIndex === index);
    button.setAttribute("aria-pressed", String(buttonIndex === index));
  });

  if (index !== null) {
    instructions.textContent = `${verses[index].reference} escolhido. Agora selecione um espaço vazio na árvore.`;
  }
}

function showVerse(index, spot) {
  document.querySelector(".reading-card")?.remove();

  const verse = verses[index];
  const card = document.createElement("article");
  card.className = "reading-card";
  card.style.setProperty("--x", spot.style.getPropertyValue("--x"));
  card.style.setProperty("--y", spot.style.getPropertyValue("--y"));

  const reference = document.createElement("h3");
  reference.textContent = verse.reference;
  const text = document.createElement("p");
  text.textContent = verse.text;
  card.append(reference, text);

  const yPosition = Number.parseFloat(spot.style.getPropertyValue("--y"));
  if (yPosition >= 62) {
    card.classList.add("is-low");
  }
  document.querySelector("#ornament-layer").append(card);
}

function placeVerse(index, spot) {
  if (placedVerses.has(index) || spot.dataset.verse !== undefined) {
    return;
  }

  const spotIndex = Number(spot.dataset.spot);
  placedVerses.set(index, spotIndex);
  spot.dataset.verse = String(index);
  spot.classList.add("has-ornament");
  spot.innerHTML = `<span>${verses[index].reference}</span>`;
  spot.setAttribute("aria-label", `${verses[index].reference}. Toque para ler novamente.`);
  verseButtons[index].classList.remove("is-selected");
  verseButtons[index].classList.add("is-placed");
  verseButtons[index].disabled = true;
  setSelectedVerse(null);

  const total = verses.length;
  progressCount.textContent = `${placedVerses.size} de ${total}`;
  instructions.textContent = placedVerses.size === total
    ? "Todos os versículos encontraram seu lugar."
    : "Escolha outro versículo para continuar enfeitando a árvore.";

  showVerse(index, spot);

  if (placedVerses.size === total) {
    treeStage.classList.add("is-complete");
    treeStage.setAttribute("aria-label", "Árvore de Natal brilhando com todos os versículos. Toque em um enfeite para ler.");
    finalMessage.hidden = false;
    finalMessage.focus({ preventScroll: true });
    finalMessage.scrollIntoView({ behavior: "smooth", block: "center" });
  }
}

function getSpotAtPoint(x, y) {
  const treeBounds = treeStage.getBoundingClientRect();
  if (x < treeBounds.left || x > treeBounds.right || y < treeBounds.top || y > treeBounds.bottom) {
    return null;
  }

  return spots
    .filter((spot) => spot.dataset.verse === undefined)
    .sort((first, second) => {
      const firstBounds = first.getBoundingClientRect();
      const secondBounds = second.getBoundingClientRect();
      const firstDistance = Math.hypot(firstBounds.x + firstBounds.width / 2 - x, firstBounds.y + firstBounds.height / 2 - y);
      const secondDistance = Math.hypot(secondBounds.x + secondBounds.width / 2 - x, secondBounds.y + secondBounds.height / 2 - y);
      return firstDistance - secondDistance;
    })[0] ?? null;
}

function moveDragGhost(x, y) {
  if (dragGhost) {
    dragGhost.style.left = `${x}px`;
    dragGhost.style.top = `${y}px`;
  }
}

function finishPointerDrag(event) {
  if (!activePointer || activePointer.pointerId !== event.pointerId) {
    return;
  }

  if (dragGhost) {
    const spot = getSpotAtPoint(event.clientX, event.clientY);
    if (spot) {
      placeVerse(activePointer.verseIndex, spot);
    } else {
      instructions.textContent = "Solte o versículo sobre a árvore para colocá-lo.";
    }

    dragGhost.remove();
    dragGhost = null;
    suppressNextClick = true;
    window.setTimeout(() => {
      suppressNextClick = false;
    }, 0);
  }

  activePointer = null;
}

verseButtons.forEach((button, index) => {
  button.setAttribute("aria-pressed", "false");
  button.addEventListener("pointerdown", (event) => {
    if (event.button !== 0 || placedVerses.has(index)) {
      return;
    }

    activePointer = {
      pointerId: event.pointerId,
      verseIndex: index,
      startX: event.clientX,
      startY: event.clientY
    };
  });

  button.addEventListener("click", () => {
    if (suppressNextClick) {
      return;
    }

    if (placedVerses.has(index)) {
      return;
    }

    setSelectedVerse(selectedVerse === index ? null : index);
    if (selectedVerse === null) {
      instructions.textContent = "Escolha um versículo para colocar na árvore.";
    }
  });
});

document.addEventListener("pointermove", (event) => {
  if (!activePointer || activePointer.pointerId !== event.pointerId) {
    return;
  }

  const distance = Math.hypot(event.clientX - activePointer.startX, event.clientY - activePointer.startY);
  if (!dragGhost && distance > 8) {
    event.preventDefault();
    dragGhost = verseButtons[activePointer.verseIndex].cloneNode(true);
    dragGhost.classList.add("is-dragging");
    dragGhost.setAttribute("aria-hidden", "true");
    document.body.append(dragGhost);
  }

  if (dragGhost) {
    event.preventDefault();
    moveDragGhost(event.clientX, event.clientY);
  }
}, { passive: false });

document.addEventListener("pointerup", finishPointerDrag);
document.addEventListener("pointercancel", finishPointerDrag);

spots.forEach((spot) => {
  spot.addEventListener("click", () => {
    const placedIndex = Number(spot.dataset.verse);
    if (spot.dataset.verse !== undefined) {
      showVerse(placedIndex, spot);
      return;
    }

    if (selectedVerse === null) {
      instructions.textContent = "Primeiro escolha um versículo na lista.";
      return;
    }

    placeVerse(selectedVerse, spot);
  });

});

resetButton.addEventListener("click", () => {
  placedVerses.clear();
  selectedVerse = null;
  document.querySelector(".reading-card")?.remove();
  treeStage.classList.remove("is-complete");
  treeStage.setAttribute("aria-label", "Árvore de Natal. Escolha um espaço vazio para colocar um versículo.");
  finalMessage.hidden = true;
  progressCount.textContent = `0 de ${verses.length}`;
  instructions.textContent = "Arraste um versículo até a árvore ou toque nele e escolha um espaço vazio.";
  spots.forEach((spot, index) => {
    spot.classList.remove("has-ornament");
    delete spot.dataset.verse;
    spot.replaceChildren();
    spot.setAttribute("aria-label", `Espaço vazio ${index + 1}`);
  });

  verseButtons.forEach((button) => {
    button.disabled = false;
    button.classList.remove("is-selected", "is-placed");
    button.setAttribute("aria-pressed", "false");
  });
});
