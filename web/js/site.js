/**
 * 全站通用脚本（web/js/site.js）
 * 只做三件和页面内容无关的事：
 * 1. 手机宽度下展开 / 收起导航菜单
 * 2. 给当前所在页面的导航链接加上高亮
 * 3. 根据本地有没有 Token，切换「登录 / 注册」和「我的主页」
 */
const nav = document.querySelector(".site-nav");
const toggle = document.getElementById("nav-toggle");

/* ---------------------- 1. 移动端菜单 ---------------------- */
if (nav && toggle) {
  toggle.addEventListener("click", () => {
    const open = nav.classList.toggle("open");
    toggle.setAttribute("aria-expanded", open ? "true" : "false");
    toggle.textContent = open ? "收起" : "菜单";
  });

  nav.addEventListener("click", (event) => {
    const link = event.target.closest(".nav-links a");
    if (!link || !nav.classList.contains("open")) return;
    nav.classList.remove("open");
    toggle.setAttribute("aria-expanded", "false");
    toggle.textContent = "菜单";
  });
}

/* ---------------------- 2. 当前页高亮 ---------------------- */
const here = (location.pathname.split("/").pop() || "index.html").toLowerCase();
// 详情页属于「笔记书库」，让它也高亮书库那一项
const pageMap = { "article.html": "articles.html" };
const currentNav = pageMap[here] || here;
document.querySelectorAll(".nav-links a").forEach((link) => {
  const href = (link.getAttribute("href") || "").toLowerCase();
  if (href && href === currentNav) link.setAttribute("aria-current", "page");
});

/* ---------------------- 3. 登录态切换 ---------------------- */
function readToken() {
  try {
    return localStorage.getItem("access_token") || "";
  } catch (error) {
    return "";
  }
}
const hasToken = Boolean(readToken());
document.querySelectorAll("[data-nav-auth]").forEach((el) => {
  el.hidden = hasToken;
});
document.querySelectorAll("[data-nav-me]").forEach((el) => {
  el.hidden = !hasToken;
});

/* ---------------------- 4. 页脚年份 ---------------------- */
const yearEl = document.getElementById("foot-year");
if (yearEl) yearEl.textContent = String(new Date().getFullYear());
