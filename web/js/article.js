/**
 * 笔记详情页逻辑（web/js/article.js）
 * 从地址栏读 ?id=，到 notes-data.js 里找对应的那篇，渲染正文。
 */
import { NOTES, findNote, categoryLabel } from "./notes-data.js";

const categoryEl = document.getElementById("detail-category");
const dateEl = document.getElementById("detail-date");
const titleEl = document.getElementById("detail-title");
const bodyEl = document.getElementById("detail-body");
const nextLink = document.getElementById("next-link");

const id = new URLSearchParams(location.search).get("id");
const note = findNote(id);

if (!note) {
  // 没带 id 或 id 不存在：给出提示，不让页面空着
  categoryEl.textContent = "提示";
  dateEl.textContent = "—";
  titleEl.textContent = "没有找到这篇笔记";
  bodyEl.innerHTML = `<p>地址栏里的 id 可能不对。回到书库挑一篇想读的，或者直接打开
    <a class="note-link" href="articles.html">笔记书库</a>。</p>`;
  nextLink.href = "articles.html";
  nextLink.textContent = "去书库 →";
} else {
  categoryEl.textContent = categoryLabel(note.category);
  dateEl.textContent = note.date;
  titleEl.textContent = note.title;
  bodyEl.innerHTML = note.body.map((text) => `<p>${text}</p>`).join("");
  document.title = `${note.title} · 像素小屋`;

  // 下一篇：按数组顺序找下一项，最后一篇回到第一篇
  const index = NOTES.findIndex((item) => item.id === note.id);
  const next = NOTES[(index + 1) % NOTES.length];
  nextLink.href = `article.html?id=${next.id}`;
  nextLink.textContent = "下一篇 →";
}
