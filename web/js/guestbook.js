/**
 * 留言墙逻辑（web/js/guestbook.js）
 * 留言保存在浏览器本地（localStorage），刷新后还在，换设备就看不到。
 */
const STORAGE_KEY = "pixel_home_guestbook";

const form = document.getElementById("gb-form");
const nameInput = document.getElementById("gb-name");
const textInput = document.getElementById("gb-text");
const countEl = document.getElementById("gb-count");
const tipEl = document.getElementById("gb-tip");
const listEl = document.getElementById("gb-list");
const clearBtn = document.getElementById("gb-clear");
const moodRow = document.getElementById("mood-row");

/** 当前选中的心情 */
let currentMood = "😀";

/* ---------------------- 读写本地留言 ---------------------- */
function loadNotes() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const data = JSON.parse(raw);
    return Array.isArray(data) ? data : null;
  } catch (error) {
    return null;
  }
}

function saveNotes(list) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(list));
    return true;
  } catch (error) {
    return false;
  }
}

/** 第一次打开时放两条示例留言，让「墙」不是空的 */
function seedIfEmpty() {
  const saved = loadNotes();
  if (saved && saved.length) return saved;
  if (saved && saved.length === 0) return saved; // 用户主动清空过，不要再塞示例
  const samples = [
    {
      name: "小屋主人",
      mood: "🌙",
      text: "这里是我的第一个留言。以后每读完一本书，就回来贴一句。",
      time: "2026-11-24T21:10:00+08:00",
    },
    {
      name: "路过的朋友",
      mood: "😀",
      text: "像素风的页面挺可爱的，收藏了。",
      time: "2026-11-28T10:02:00+08:00",
    },
  ];
  saveNotes(samples);
  return samples;
}

/* ---------------------- 渲染 ---------------------- */
function formatTime(iso) {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return String(iso);
  const pad = (num) => String(num).padStart(2, "0");
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())} `
    + `${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

function itemHTML(item) {
  return `
    <article class="gb-item">
      <p class="gb-item-head">
        <span class="gb-name">${escapeHTML(item.name)}</span>
        <span>${escapeHTML(item.mood || "😀")}</span>
        <span>${formatTime(item.time)}</span>
      </p>
      <p class="gb-text">${escapeHTML(item.text)}</p>
    </article>
  `;
}

/** 把用户输入里的尖括号转义掉，避免留言内容破坏页面结构 */
function escapeHTML(text) {
  return String(text)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

let notes = seedIfEmpty();

function renderList() {
  if (!notes.length) {
    listEl.innerHTML = `
      <div class="empty" style="grid-column:1 / -1;">
        <span class="empty-emoji">🫧</span>
        墙上还没有字，来当第一个留言的人吧。
      </div>`;
    return;
  }
  // 最新的排在最前
  const sorted = notes.slice().sort((a, b) => new Date(b.time) - new Date(a.time));
  listEl.innerHTML = sorted.map(itemHTML).join("");
}

function setTip(message, type = "") {
  tipEl.textContent = message;
  tipEl.className = "form-tip" + (type ? " " + type : "");
}

/* ---------------------- 事件绑定 ---------------------- */
// 字数统计
textInput.addEventListener("input", () => {
  countEl.textContent = String(textInput.value.length);
});

// 选心情
moodRow.addEventListener("click", (event) => {
  const btn = event.target.closest(".mood-btn");
  if (!btn) return;
  currentMood = btn.dataset.mood;
  moodRow.querySelectorAll(".mood-btn").forEach((item) => {
    const active = item === btn;
    item.classList.toggle("is-active", active);
    item.setAttribute("aria-pressed", String(active));
  });
});

// 提交留言
form.addEventListener("submit", (event) => {
  event.preventDefault();

  const name = nameInput.value.trim();
  const text = textInput.value.trim();

  if (!name) {
    setTip("先取个昵称吧，最多 12 个字。", "error");
    nameInput.focus();
    return;
  }
  if (!text) {
    setTip("留言内容还是空的，写一句再贴上去。", "error");
    textInput.focus();
    return;
  }
  if (text.length > 200) {
    setTip("留言最多 200 字，精简一下吧。", "error");
    textInput.focus();
    return;
  }

  notes.push({
    name,
    mood: currentMood,
    text,
    time: new Date().toISOString(),
  });

  if (!saveNotes(notes)) {
    setTip("浏览器禁止了本地存储，这条留言刷新后会消失。", "error");
  } else {
    setTip("贴好啦，就在下面的墙上。", "ok");
  }

  renderList();
  form.reset();
  countEl.textContent = "0";
  // reset 之后心情按钮也要回到默认的 😀
  currentMood = "😀";
  moodRow.querySelectorAll(".mood-btn").forEach((item) => {
    const active = item.dataset.mood === "😀";
    item.classList.toggle("is-active", active);
    item.setAttribute("aria-pressed", String(active));
  });
  nameInput.focus();
});

// 清空全部
clearBtn.addEventListener("click", () => {
  if (!notes.length) {
    setTip("墙上本来就是空的。", "");
    return;
  }
  const ok = confirm("确定要清空墙上的全部留言吗？清空后不可恢复。");
  if (!ok) return;
  notes = [];
  saveNotes(notes);
  renderList();
  setTip("已经清空了。", "");
});

/* ---------------------- 初始化 ---------------------- */
renderList();
