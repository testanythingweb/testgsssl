// js/app.js (पूरी फाइल कॉपी करें)

// 1. थीम सेटिंग
const currentTheme = localStorage.getItem("theme") || "light";
document.documentElement.setAttribute("data-theme", currentTheme);

function toggleTheme() {
  const theme = document.documentElement.getAttribute("data-theme") === "dark" ? "light" : "dark";
  document.documentElement.setAttribute("data-theme", theme);
  localStorage.setItem("theme", theme);
}

// 2. स्मार्ट बेस पाथ (ताकि पता चले कि हम किस फोल्डर में हैं)
function getBasePath() {
  const path = window.location.pathname;
  if (path.includes('/admin/') || path.includes('/teacher/') || path.includes('/student/')) {
    return '../'; // अगर सब-फोल्डर में हैं, तो एक कदम बाहर
  }
  return './'; // अगर मुख्य (root) फोल्डर में हैं
}

// 3. साइडबार बनाना
function renderSidebar(role, activePage) {
  const base = getBasePath();
  let navLinks = '';
  
  if (role === 'student' || role === 'guest' || !role) {
    navLinks = `
      <a href="${base}index.html" class="${activePage==='index'?'active':''}">🏠 होम</a>
      <a href="${base}student/dashboard.html" class="${activePage==='dashboard'?'active':''}">📊 डैशबोर्ड</a>
      <a href="${base}student/test.html" class="${activePage==='test'?'active':''}">📝 नया टेस्ट</a>
      <a href="${base}student/notices.html" class="${activePage==='notices'?'active':''}">📌 सूचनाएं</a>
      <a href="${base}student/report.html" class="${activePage==='report'?'active':''}">📢 रिपोर्ट/सुझाव</a>
    `;
  } else if (role === 'teacher') {
    navLinks = `
      <a href="${base}teacher/index.html" class="${activePage==='index'?'active':''}">👨‍🏫 टीचर होम</a>
      <a href="${base}teacher/reports.html" class="${activePage==='reports'?'active':''}">📈 छात्रों की रिपोर्ट</a>
      <a href="${base}teacher/questions.html" class="${activePage==='questions'?'active':''}">📚 प्रश्न बैंक</a>
    `;
  } else if (role === 'admin') {
    navLinks = `
      <a href="${base}admin/index.html" class="${activePage==='index'?'active':''}">👑 एडमिन होम</a>
      <a href="${base}admin/teachers.html" class="${activePage==='teachers'?'active':''}">👨‍🏫 टीचर मैनेज</a>
      <a href="${base}admin/reports.html" class="${activePage==='reports'?'active':''}">📊 सभी रिपोर्ट्स</a>
      <a href="${base}admin/feedback.html" class="${activePage==='feedback'?'active':''}">📢 फीडबैक</a>
    `;
  }

  const sidebarHTML = `
    <div class="sidebar" id="sidebar">
      <div class="brand">🎓 GSSSL Portal</div>
      <nav>
        ${navLinks}
        <div style="flex:1"></div>
        <hr style="border-color:#1e293b; margin:10px 0;">
        <a href="#" onclick="toggleTheme()">🌓 थीम बदलें</a>
        <a href="#" onclick="handleLogout()" class="btn-danger" style="justify-content:center;">लॉगआउट</a>
      </nav>
    </div>
  `;
  document.body.insertAdjacentHTML("afterbegin", sidebarHTML);

  const topbarHTML = `
    <div class="mobile-topbar">
      <div class="brand">GSSSL</div>
      <button class="menu-btn" onclick="document.getElementById('sidebar').classList.toggle('open')">☰</button>
    </div>
  `;
  document.body.insertAdjacentHTML("afterbegin", topbarHTML);
}

// 4. लॉगआउट लॉजिक
window.handleLogout = async function() {
  try {
    const { auth } = await import('./firebase.js');
    const { signOut } = await import("https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js");
    await signOut(auth);
  } catch(e) { console.log("Logout error", e); }
  
  localStorage.clear();
  sessionStorage.clear();
  
  // फोल्डर के हिसाब से सही login.html पर भेजें
  const base = getBasePath();
  window.location.href = base + 'login.html';
}

// 5. पेज लोड होने पर सब इनिशियलाइज करें
document.addEventListener("DOMContentLoaded", () => {
  const role = localStorage.getItem('gsssl_role') || 'guest';
  
  // फाइल का नाम निकालें (जैसे index.html -> index)
  const filename = window.location.pathname.split("/").pop().replace(".html", "") || "index";
  
  // पेज को एक्टिवेट करें
  renderSidebar(role, filename);
});