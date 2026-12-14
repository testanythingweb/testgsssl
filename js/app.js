// js/app.js (पूरी फाइल)

// 1. थीम सेटिंग (Dark/Light)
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
  if (path.includes('/admin/') || path.includes('/teacher/') || path.includes('/student/') || path.includes('/bank/')) {
    return '../../'; // bank जैसे गहरे फोल्डर के लिए (अगर ज़रूरत हो तो समायोजित करें)
  }
  if (path.includes('/admin/') || path.includes('/teacher/') || path.includes('/student/')) {
    return '../';
  }
  return './';
}

// 3. साइडबार बनाना (सभी रोल्स के लिए सही लिंक्स के साथ)
function renderSidebar(role, activePage) {
  const base = getBasePath();
  let navLinks = '';
  
  // 🔥 छात्र या गेस्ट के लिए
  if (role === 'student' || role === 'guest' || !role) {
    navLinks = `
      <a href="${base}index.html" class="${activePage==='index'?'active':''}">🏠 होम</a>
      <a href="${base}student/dashboard.html" class="${activePage==='dashboard'?'active':''}">📊 डैशबोर्ड</a>
      <a href="${base}student/test.html" class="${activePage==='test'?'active':''}">📝 नया टेस्ट</a>
      <a href="${base}student/notices.html" class="${activePage==='notices'?'active':''}">📌 सूचनाएं</a>
      <a href="${base}student/report.html" class="${activePage==='report'?'active':''}">📢 रिपोर्ट/सुझाव</a>
      <a href="${base}student/share.html" class="${activePage==='share'?'active':''}">🔗 शेयर करें</a>
    `;
  } 
  // 🔥 टीचर के लिए
  else if (role === 'teacher') {
    navLinks = `
      <a href="${base}teacher/index.html" class="${activePage==='index'?'active':''}">👨‍🏫 टीचर होम</a>
      <a href="${base}teacher/reports.html" class="${activePage==='reports'?'active':''}">📈 छात्रों की रिपोर्ट</a>
      <a href="${base}teacher/questions.html" class="${activePage==='questions'?'active':''}">📚 प्रश्न बैंक</a>
    `;
  } 
  // 🔥 एडमिन के लिए
  else if (role === 'admin') {
    navLinks = `
      <a href="${base}admin/index.html" class="${activePage==='index'?'active':''}">👑 एडमिन होम</a>
      <a href="${base}admin/teachers.html" class="${activePage==='teachers'?'active':''}">👨‍🏫 टीचर मैनेज</a>
      <a href="${base}admin/reports.html" class="${activePage==='reports'?'active':''}">📊 सभी रिपोर्ट्स</a>
      <a href="${base}admin/feedback.html" class="${activePage==='feedback'?'active':''}">📢 फीडबैक</a>
    `;
  }

  // साइडबार का HTML (logo.jpg के साथ)
  const sidebarHTML = `
    <div class="sidebar" id="sidebar">
      <div class="brand" style="display:flex; align-items:center; gap:10px; padding: 20px; border-bottom: 1px solid #1e293b;">
        <img src="${base}logo.jpg" alt="School Logo" style="height:42px; width:42px; border-radius:10px; object-fit:cover; border:2px solid #334155;">
        <div>
          <div style="font-size:1rem; font-weight:700; color:#fff;">GSSSL Portal</div>
          <div style="font-size:0.7rem; color:#94a3b8;">लछड़सर</div>
        </div>
      </div>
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

  // मोबाइल टॉपबार
  const topbarHTML = `
    <div class="mobile-topbar">
      <div class="brand" style="display:flex; align-items:center; gap:8px;">
        <img src="${base}logo.jpg" alt="Logo" style="height:32px; width:32px; border-radius:6px; object-fit:cover;">
        <span>GSSSL</span>
      </div>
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
  
  const base = getBasePath();
  window.location.href = base + 'login.html';
}

// 5. पेज लोड होने पर सब इनिशियलाइज करें
document.addEventListener("DOMContentLoaded", () => {
  const role = localStorage.getItem('gsssl_role') || 'guest';
  
  // फाइल का नाम निकालें (जैसे index.html -> index)
  const filename = window.location.pathname.split("/").pop().replace(".html", "") || "index";
  
  // अगर हम होम पेज (index.html) या लॉगिन पेज पर हैं, तो साइडबार नहीं दिखाना है
  if (filename === 'index' || filename === 'login') return;

  // बैंक फोल्डर के अंदर वाले पेजों पर साइडबार न दिखे (वैकल्पिक, अगर चाहें तो हटा सकते हैं)
  if (window.location.pathname.includes('/bank/')) return;

  // पेज को एक्टिवेट करें
  renderSidebar(role, filename);
});