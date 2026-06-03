const { readFileSync } = require("node:fs");
const test = require("node:test");
const assert = require("node:assert/strict");

const html = readFileSync("sites/interior-partner-dashboard/index.html", "utf8");
const script = readFileSync("sites/interior-partner-dashboard/dashboard.js", "utf8");

test("dashboard exposes core purchase status sections", () => {
  assert.match(html, /인테리어 파트너 구매현황/);
  assert.match(html, /구매 확률 대시보드/);
  assert.match(html, /파트너별 구매현황/);
  assert.match(html, /오늘의 우선순위/);
});

test("dashboard data contains probability and purchase fields", () => {
  assert.match(script, /probability:\s*86/);
  assert.match(script, /purchase:\s*184000000/);
  assert.match(script, /weightedRevenue/);
  assert.match(script, /getProbabilityClass/);
});
