"use strict";

// Hands run from spades to clubs. T is ten and a dash is a void.
const lessons = [
  {
    title: "High cards",
    tip: "An ace counts 4 high card points (HCP), a king 3, a queen 2 and a jack 1. Tens and lower cards count zero. Add all four suits.",
    question: "How many HCP do you hold?",
    deals: [
      {
        hand: "JT84 963 852 764", options: ["0", "1", "2"], answer: "1",
        why: "The jack of spades earns 1. The ten beside it adds nothing."
      },
      {
        hand: "A75 864 K932 A65", options: ["7", "8", "11"], answer: "11",
        why: "Count both aces. Spades give 4, diamonds 3 and clubs 4. That makes 11."
      },
      {
        hand: "965 KQJ7 T64 832", options: ["5", "6", "7"], answer: "6",
        why: "All the points are in hearts. The king, queen and jack give 3 + 2 + 1 = 6."
      },
      {
        hand: "AQ863 7 K952 K64", options: ["12", "13", "14"], answer: "12",
        why: "The ace and queen of spades give 6. Two kings add 6 more. The lone heart adds no HCP."
      }
    ]
  }
];

function newLesson() {
  return { index: 0, choice: null, score: 0 };
}

function answerDeal(lesson, state, choice) {
  const deal = lesson.deals[state.index];
  if (state.choice !== null || !deal.options.includes(choice)) return;
  state.choice = choice;
  if (choice === deal.answer) state.score++;
}

function nextDeal(lesson, state) {
  if (state.choice === null) return;
  if (state.index + 1 === lesson.deals.length) {
    Object.assign(state, newLesson());
  } else {
    state.index++;
    state.choice = null;
  }
}

function startCourse() {
  const byId = id => document.getElementById(id);
  const states = lessons.map(newLesson);
  let current = 0;

  function element(tag, text, className) {
    const item = document.createElement(tag);
    item.textContent = text;
    if (className) item.className = className;
    return item;
  }

  function showHand(hand) {
    const suits = ["Spades", "Hearts", "Diamonds", "Clubs"];
    const ranks = { A: "ace", K: "king", Q: "queen", J: "jack", T: "10", "-": "void" };
    byId("hand").replaceChildren();
    hand.split(" ").forEach((cards, i) => {
      const color = i === 1 || i === 2 ? "red" : "black";
      const pip = "♠♥♦♣"[i];
      const row = element("div", "", "suit-row");
      row.setAttribute("role", "listitem");
      const words = [...cards].map(r => ranks[r] || r).join(", ");
      row.append(element("span", suits[i] + ", " + words, "spoken"));
      row.append(element("span", pip, "suit-label " + color));
      for (const rank of cards) {
        if (rank === "-") {
          row.append(element("span", "Void", "card void"));
        } else {
          const card = element("span", "", "card " + color);
          card.append(element("span", rank === "T" ? "10" : rank, "rank"), element("span", pip, "pip"));
          row.append(card);
        }
      }
      for (const child of [...row.children].slice(1)) child.setAttribute("aria-hidden", "true");
      byId("hand").append(row);
    });
  }

  function render(focus) {
    const lesson = lessons[current];
    const state = states[current];
    const deal = lesson.deals[state.index];
    const answered = state.choice !== null;
    const last = state.index + 1 === lesson.deals.length;

    [...byId("lessons").children].forEach((button, i) => {
      if (i === current) button.setAttribute("aria-current", "step");
      else button.removeAttribute("aria-current");
    });
    byId("topic").textContent = lesson.title;
    byId("progress").textContent = "Hand " + (state.index + 1) + " of " + lesson.deals.length;
    byId("tip").textContent = lesson.tip;
    byId("question").textContent = deal.question || lesson.question;
    showHand(deal.hand);
    byId("choices").replaceChildren();
    for (const choice of deal.options) {
      const button = element("button", choice);
      button.type = "button";
      button.disabled = answered;
      if (choice === state.choice) button.classList.add("chosen");
      button.onclick = () => {
        answerDeal(lesson, state, choice);
        render("result");
      };
      byId("choices").append(button);
    }

    byId("feedback").hidden = !answered;
    if (answered) {
      byId("result").textContent = state.choice === deal.answer
        ? "Correct — " + deal.answer
        : "You chose " + state.choice + ". The answer is " + deal.answer + ".";
      const score = last ? " Lesson score " + state.score + " out of " + lesson.deals.length + "." : "";
      byId("why").textContent = deal.why + score;
      byId("next").textContent = last ? "Repeat lesson" : "Next hand";
    }
    if (focus) byId(focus).focus();
  }

  lessons.forEach((lesson, i) => {
    const button = element("button", (i + 1) + ". " + lesson.title, "secondary");
    button.type = "button";
    button.onclick = () => {
      current = i;
      render("topic");
    };
    byId("lessons").append(button);
  });
  byId("lessons").hidden = lessons.length === 1;
  byId("next").onclick = () => {
    nextDeal(lessons[current], states[current]);
    render("topic");
  };
  render();
}

if (typeof module !== "undefined" && module.exports) {
  module.exports = { lessons, newLesson, answerDeal, nextDeal };
} else {
  startCourse();
}
