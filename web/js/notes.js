/**
 * 笔记书库页逻辑（web/js/notes.js）
 * 核心交互：分类 Tab 筛选 + 关键词搜索，两者可以叠加。
 */
import { NOTES, CATEGORIES, categoryLabel } from "./notes-data.js";

const tabsEl = document.getElementById("tabs");
const listEl = document.getElementById("note-list");
const emptyEl = document.getElementById("empty");
const tipEl = document.getElementById("result-tip");
const searchEl = document.getElementById("search");
const clearBtn = document.getElementById("search-clear");

/** 当前筛选状态：分类 + 关键词 */
const state = { category: "all", keyword: "" };

/** 一篇笔记的卡片结构 */
function cardHTML(note) {
  return `
    <article class="note-card">
      <p class="note-top">
        <span class="tag">${categoryLabel(note.category)}</span>
        <span>${note.date}</span>
      </p>
      <h3 class="note-title">${note.title}</h3>
      <p class="note-excerpt">${note.excerpt}</p>
      <p class="note-foot">
        <span>${note.tags.join(" · ")}</span>
        <a class="note-link" href="article.html?id=${note.id}">阅读 →</a>
      </p>
    </article>
  `;
}

/* ---------------------- 1. 生成分类 Tab ---------------------- */
function buildTabs() {
  tabsEl.innerHTML = CATEGORIES.map((cat) => {
    const count = cat.key === "all"
      ? NOTES.length
      : NOTES.filter((note) => note.category === cat.key).length;
    return `
      <button class="tab${cat.key === state.category ? " is-active" : ""}"
              type="button"
              role="tab"
              data-cat="${cat.key}"
              aria-selected="${cat.key === state.category}">
        ${cat.label}<span class="tab-count">${count}</span>
      </button>
    `;
  }).join("");
}

/* ---------------------- 2. 计算要显示的笔记 ---------------------- */
function currentList() {
  const keyword = state.keyword.trim().toLowerCase();
  return NOTES.filter((note) => {
    const catOk = state.category === "all" || note.category === state.category;
    if (!catOk) return false;
    if (!keyword) return true;
    const haystack = [
      note.title,
      note.excerpt,
      note.tags.join(" "),
      note.body.join(" "),
    ].join(" ").toLowerCase();
    return haystack.includes(keyword);
  });
}

/* ---------------------- 3. 渲染结果 ---------------------- */
function render() {
  const notes = currentList();

  if (notes.length === 0) {
    listEl.innerHTML = "";
    emptyEl.hidden = false;
  } else {
    emptyEl.hidden = true;
    // 按日期从新到旧排序
    const sorted = notes.slice().sort((a, b) => b.date.localeCompare(a.date));
    listEl.innerHTML = sorted.map(cardHTML).join("");
  }

  tipEl.textContent = state.keyword
    ? `关键词「${state.keyword}」找到 ${notes.length} 篇`
    : `共 ${notes.length} 篇`;
}

/* ---------------------- 4. 绑定事件 ---------------------- */
buildTabs();
render();

// 点击分类
tabsEl.addEventListener("click", (event) => {
  const btn = event.target.closest(".tab");
  if (!btn) return;
  state.category = btn.dataset.cat;
  // 把高亮状态切到被点的那一个
  tabsEl.querySelectorAll(".tab").forEach((item) => {
    const active = item === btn;
    item.classList.toggle("is-active", active);
    item.setAttribute("aria-selected", String(active));
  });
  render();
});

// 输入关键词（250ms 防抖，避免每敲一个字都重排）
let timer = null;
searchEl.addEventListener("input", () => {
  clearTimeout(timer);
  timer = setTimeout(() => {
    state.keyword = searchEl.value;
    render();
  }, 250);
});

// 回车立即搜索
searchEl.addEventListener("keydown", (event) => {
  if (event.key !== "Enter") return;
  event.preventDefault();
  clearTimeout(timer);
  state.keyword = searchEl.value;
  render();
});

// 清空搜索
clearBtn.addEventListener("click", () => {
  searchEl.value = "";
  state.keyword = "";
  render();
  searchEl.focus();
});
