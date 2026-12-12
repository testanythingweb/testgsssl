// js/app.js

// 1. Theme Handler
const currentTheme = localStorage.getItem("theme") || "light";
document.documentElement.setAttribute("data-theme", currentTheme);

function toggleTheme() {
  const theme = document.documentElement.getAttribute("data-theme") === "dark" ? "light" : "dark";
  document.documentElement.setAttribute("data-theme", theme);
  localStorage.setItem("theme", theme);
}

// 2. Language Handler (Basic setup, हम इसे आगे बढ़ाएंगे)
window.currentLang = localStorage.getItem("lang") || "hi";
function toggleLang() {
  window.currentLang = window.currentLang === "hi" ? "en" : "hi";
  localStorage.setItem("lang", window.currentLang);
  location.reload(); // आसान रीलोड ताकि सब अपडेट हो जाए
}

// 3. Sidebar Injection (ताकि हर पेज पर कोड डुप्लीकेट न हो)
function renderSidebar(activePage) {
  const sidebarHTML = `
    <div class="sidebar" id="sidebar">
      <div class="brand">
        <svg width="30" height="30" viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg">
          <rect width="64" height="64" rx="12" fill="#1e293b"/>
          <path d="M15 25 Q32 15 49 25 L49 45 Q32 35 15 45 Z" fill="#3b82f6"/>
        </svg>
        <h2>GSSSL Portal</h2>
      </div>
      <nav>
        <a href="index.html" class="${activePage==='index'?'active':''}">🏠 होम</a>
        <a href="dashboard.html" class="${activePage==='dashboard'?'active':''}">📊 डैशबोर्ड</a>
        <a href="test.html" class="${activePage==='test'?'active':''}">📝 टेस्ट दें</a>
        <a href="report.html" class="${activePage==='report'?'active':''}">📢 रिपोर्ट/फीडबैक</a>
        <a href="share.html" class="${activePage==='share'?'active':''}">🔗 शेयर करें</a>
        <hr style="border-color:#1e293b; margin:10px 0;">
        <a href="#" onclick="toggleTheme()">🌓 थीम बदलें</a>
        <a href="#" onclick="toggleLang()">🌐 भाषा: ${window.currentLang === 'hi' ? 'English' : 'हिन्दी'}</a>
        <a href="login.html" class="btn-danger" style="margin-top:10px; justify-content:center;">लॉगआउट</a>
      </nav>
    </div>
  `;
  document.body.insertAdjacentHTML("afterbegin", sidebarHTML);
}

// 4. Mobile Topbar
function renderMobileTopbar() {
  const topbarHTML = `
    <div class="mobile-topbar">
      <h2 style="font-size:1.1rem;">GSSSL</h2>
      <button class="menu-btn" onclick="document.getElementById('sidebar').classList.toggle('open')">☰</button>
    </div>
  `;
  document.body.insertAdjacentHTML("afterbegin", topbarHTML);
}

// 5. Init
document.addEventListener("DOMContentLoaded", () => {
  // पेज का नाम निकालें (जैसे index.html -> index)
  const path = window.location.pathname.split("/").pop().replace(".html", "") || "index";
  renderSidebar(path);
  renderMobileTopbar();
});