"use strict";

const STORAGE_KEY = "entries";
let entries = load();

const $ = (id) => document.getElementById(id);
const el = {
  title: $("title"), amount: $("amount"), type: $("type"), category: $("category"),
  addBtn: $("addBtn"), error: $("error"), filter: $("filter"),
  income: $("totalIncome"), expense: $("totalExpense"), balance: $("balance"),
  bars: $("bars"), list: $("list")
};

function load() {
  try {
    const data = JSON.parse(localStorage.getItem(STORAGE_KEY));
    return Array.isArray(data) ? data : [];
  } catch (e) {
    return [];
  }
}

function save() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(entries));
  } catch (e) {
    showError("Could not save: browser storage is unavailable or full.");
  }
}

function money(n) {
  return "₹" + Number(n).toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

function showError(msg) {
  el.error.textContent = msg;
  el.error.hidden = !msg;
}

function addEntry() {
  const title = el.title.value.trim();
  const amount = parseFloat(el.amount.value);

  if (!title) return showError("Enter a title for this entry.");
  if (!isFinite(amount) || amount <= 0) return showError("Enter an amount greater than 0.");

  showError("");
  entries.push({
    id: Date.now() + Math.floor(Math.random() * 1000),
    title: title,
    amount: Math.round(amount * 100) / 100,
    type: el.type.value,
    category: el.category.value,
    date: new Date().toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" })
  });
  save();
  el.title.value = "";
  el.amount.value = "";
  el.title.focus();
  render();
}

function deleteEntry(id) {
  entries = entries.filter((e) => e.id !== id);
  save();
  render();
}

function renderSummary() {
  let inc = 0, exp = 0;
  entries.forEach((e) => { e.type === "income" ? (inc += e.amount) : (exp += e.amount); });
  const bal = inc - exp;
  el.income.textContent = money(inc);
  el.expense.textContent = money(exp);
  el.balance.textContent = (bal < 0 ? "-" : "") + money(Math.abs(bal));
  el.balance.parentElement.classList.toggle("negative", bal < 0);
}

function renderBars() {
  const totals = {};
  entries.filter((e) => e.type === "expense").forEach((e) => {
    totals[e.category] = (totals[e.category] || 0) + e.amount;
  });
  const rows = Object.entries(totals).sort((a, b) => b[1] - a[1]);
  el.bars.textContent = "";

  if (!rows.length) {
    const p = document.createElement("p");
    p.className = "empty";
    p.textContent = "No expenses yet. Add one to see where your money goes.";
    el.bars.appendChild(p);
    return;
  }
  const max = rows[0][1];
  rows.forEach(([cat, total]) => {
    const row = document.createElement("div");
    row.className = "bar-row";
    const name = document.createElement("span");
    name.textContent = cat;
    const track = document.createElement("div");
    track.className = "bar-track";
    const fill = document.createElement("div");
    fill.className = "bar-fill";
    fill.style.width = (total / max) * 100 + "%";
    track.appendChild(fill);
    const amt = document.createElement("span");
    amt.className = "bar-amt";
    amt.textContent = money(total);
    row.append(name, track, amt);
    el.bars.appendChild(row);
  });
}

function renderList() {
  const f = el.filter.value;
  const shown = entries.filter((e) => f === "all" || e.type === f).slice().reverse();
  el.list.textContent = "";

  if (!shown.length) {
    const li = document.createElement("li");
    li.className = "empty";
    li.textContent = entries.length ? "No entries match this filter." : "No entries yet. Add your first one above.";
    el.list.appendChild(li);
    return;
  }
  shown.forEach((e) => {
    const li = document.createElement("li");
    li.className = "entry " + e.type;

    const left = document.createElement("div");
    const name = document.createElement("div");
    name.className = "name";
    name.textContent = e.title;
    const meta = document.createElement("div");
    meta.className = "meta";
    meta.textContent = e.category + " · " + e.date;
    left.append(name, meta);

    const right = document.createElement("div");
    right.className = "right";
    const amt = document.createElement("span");
    amt.className = "amt";
    amt.textContent = (e.type === "income" ? "+" : "-") + money(e.amount);
    const del = document.createElement("button");
    del.type = "button";
    del.className = "del";
    del.textContent = "Delete";
    del.setAttribute("aria-label", "Delete " + e.title);
    del.addEventListener("click", () => deleteEntry(e.id));
    right.append(amt, del);

    li.append(left, right);
    el.list.appendChild(li);
  });
}

function render() {
  renderSummary();
  renderBars();
  renderList();
}

el.addBtn.addEventListener("click", addEntry);
el.filter.addEventListener("change", renderList);
[el.title, el.amount].forEach((i) =>
  i.addEventListener("keydown", (ev) => { if (ev.key === "Enter") addEntry(); })
);

render();
