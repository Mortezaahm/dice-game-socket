let playerName = "";
let numberOfDice = 1;

const formUser = document.getElementById("formUser");
const formDiceCount = document.getElementById("formDiceCount");

const inputUser = document.getElementById("inputUser");
const diceCountInput = document.getElementById("inputDiceCount");

const welcomeMessage = document.getElementById("welcomeMessage");
const diceInfo = document.getElementById("diceInfo");

const userSection = document.getElementById("user");
const diceSection = document.getElementById("diceCountSection");

formUser.addEventListener("submit", (e) => {
  e.preventDefault();

  const nameValue = inputUser.value.trim();
  if (!nameValue) return;

  playerName = nameValue;

  // Show welcome message
  welcomeMessage.textContent = `Welcome, ${playerName}! 🎲`;

  // hide the form after entering the name
  formUser.style.opacity = "0";
  setTimeout(() => {
    formUser.style.display = "none";
  }, 300);

  // Show the dice count selection
  diceSection.style.display = "block";

  inputUser.value = "";
});

formDiceCount.addEventListener("submit", (e) => {
  e.preventDefault();

  const diceValue = parseInt(inputDiceCount.value);

  if (isNaN(diceValue) || diceValue < 1 || diceValue > 6) {
    alert("Dice count must be between 1 and 6");
    return;
  }

  numberOfDice = diceValue;

  diceInfo.textContent = `You are playing with ${numberOfDice} dice 🎲`;

  formDiceCount.style.display = "none";
  randomizeDice(diceContainer, numberOfDice);
});

const socket = io();
function createDice(number) {
  const dotPositionMatrix = {
    1: [[50, 50]],
    2: [
      [20, 20],
      [80, 80],
    ],
    3: [
      [20, 20],
      [50, 50],
      [80, 80],
    ],
    4: [
      [20, 20],
      [20, 80],
      [80, 20],
      [80, 80],
    ],
    5: [
      [20, 20],
      [20, 80],
      [50, 50],
      [80, 20],
      [80, 80],
    ],
    6: [
      [20, 20],
      [20, 80],
      [50, 20],
      [50, 80],
      [80, 20],
      [80, 80],
    ],
  };
  const dice = document.createElement("div");
  dice.classList.add("dice");
  for (const dotPosition of dotPositionMatrix[number]) {
    const dot = document.createElement("div");
    dot.classList.add("dice-dot");
    dot.style.setProperty("--top", dotPosition[0] + "%");
    dot.style.setProperty("--left", dotPosition[1] + "%");

    dice.appendChild(dot);
  }
  return dice;
}

function randomizeDice(diceContainer, numberOfDice) {
  diceContainer.innerHTML = "";
  for (let i = 0; i < numberOfDice; i++) {
    const randomNumber = Math.floor(Math.random() * 6 + 1);
    const newDice = createDice(randomNumber);
    diceContainer.appendChild(newDice);
  }
}

// const NUMBER_OF_DICE = 3;
const diceContainer = document.querySelector(".dice-container");
const btnRollDice = document.querySelector(".btn-roll-dice");

randomizeDice(diceContainer, numberOfDice);

const resultsDiv = document.getElementById("results");

const formMessage = document.getElementById("formMessage");
const inputMessage = document.getElementById("inputMessage");

formMessage.addEventListener("submit", (e) => {
  e.preventDefault();

  if (!playerName) {
    alert("Please enter your name first");
    return;
  }

  const commentText = inputMessage.value.trim();
  if (!commentText) return;

  socket.emit("newComment", {
    name: playerName,
    comment: commentText,
  });

  inputMessage.value = "";
});

socket.on("diceResult", (data) => {
  const p = document.createElement("p");
  p.textContent = `${data.name} rolled ${data.diceValue} | Total Sum: ${data.totalSum}`;
  resultsDiv.appendChild(p);
});

socket.on("newComment", (data) => {
  const p = document.createElement("p");
  p.textContent = `${data.name}: ${data.comment}`;
  p.style.color = "green";
  resultsDiv.appendChild(p);
});

btnRollDice.addEventListener("click", () => {
  if (!playerName) {
    alert("Please enter your name first");
    return;
  }

  const interval = setInterval(() => {
    randomizeDice(diceContainer, numberOfDice);
  }, 50);

  setTimeout(() => {
    clearInterval(interval);

    /* This part is just for one Dice

    // final dice value between 1 and 6
    const finalNumber = Math.floor(Math.random() * 6 + 1);

    diceContainer.innerHTML = "";
    diceContainer.appendChild(createDice(finalNumber));

    // send the result to the server
    socket.emit("rollDice", {
      name: playerName,
      diceValue: finalNumber,
    });
  }, 1000); */

    // For multiple dice, we need to calculate the total sum and send that to the server
    let thisRollSum = 0;
    diceContainer.innerHTML = "";
    for (let i = 0; i < numberOfDice; i++) {
      const finalNumber = Math.floor(Math.random() * 6 + 1);
      thisRollSum += finalNumber;
      diceContainer.appendChild(createDice(finalNumber));
    }
    socket.emit("rollDice", {
      name: playerName,
      diceValue: thisRollSum,
    });
  }, 1000);
});
