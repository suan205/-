/**
 * 首页逻辑（web/js/home.js）
 * 从 notes-data.js 里按日期取最新 3 篇，渲染到「最新笔记」区域。
 */
import { NOTES, categoryLabel } from "./notes-data.js";

const listEl = document.getElementById("latest-list");

/** 一篇笔记的卡片结构（和书库列表页保持一致） */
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

const latest = NOTES.slice()
  .sort((a, b) => b.date.localeCompare(a.date))
  .slice(0, 3);

if (listEl) listEl.innerHTML = latest.map(cardHTML).join("");
