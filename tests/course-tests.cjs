"use strict";

// Run with node tests/course-tests.cjs. No browser or packages needed.
const assert = require("node:assert/strict");
const { lessons, newLesson, answerDeal, nextDeal } = require("../course.js");

const ranks = "AKQJT98765432";
const seen = new Set();
for (const lesson of lessons) {
  assert.ok(lesson.deals.length >= 4);
  const state = newLesson();
  for (const [i, deal] of lesson.deals.entries()) {
    assert.ok(!seen.has(deal.hand), deal.hand);
    seen.add(deal.hand);
    const suits = deal.hand.split(" ").map(s => s === "-" ? "" : s);
    assert.equal(suits.length, 4);
    assert.equal(suits.join("").length, 13, deal.hand);
    for (const suit of suits) {
      const sorted = [...ranks].filter(rank => suit.includes(rank)).join("");
      assert.equal(suit, sorted, "Valid, distinct, descending ranks in " + deal.hand);
    }
    assert.ok(deal.options.length >= 3);
    assert.equal(new Set(deal.options).size, deal.options.length);
    assert.ok(deal.options.includes(deal.answer));
    assert.ok(deal.why.trim());

    const hcp = [...suits.join("")].reduce((sum, rank) =>
      sum + Math.max(0, 4 - ranks.indexOf(rank)), 0);
    assert.equal(deal.answer, String(hcp), deal.hand);

    assert.deepEqual(state, { index: i, choice: null, score: i });
    nextDeal(lesson, state);
    answerDeal(lesson, state, "invalid");
    assert.deepEqual(state, { index: i, choice: null, score: i });
    answerDeal(lesson, state, deal.answer);
    answerDeal(lesson, state, deal.answer);
    assert.deepEqual(state, { index: i, choice: deal.answer, score: i + 1 });
    nextDeal(lesson, state);
  }
  assert.deepEqual(state, newLesson(), "Repeating clears this lesson’s score");
  const deal = lesson.deals[0];
  const wrong = deal.options.find(o => o !== deal.answer);
  answerDeal(lesson, state, wrong);
  answerDeal(lesson, state, deal.answer);
  assert.deepEqual(state, { index: 0, choice: wrong, score: 0 });
}

console.log("Verified " + seen.size + " deals across " + lessons.length + " lessons.");
