// js/app.js (पूरी फाइल - PWA के साथ)

// 1. थीम सेटिंग
const currentTheme = localStorage.getItem("theme") || "light";
document.documentElement.setAttribute("data-theme", currentTheme);

function toggleTheme() {
  const theme = document.documentElement.getAttribute("data-theme") === "dark" ? "light" : "dark";
  document.documentElement.setAttribute("data-theme", theme);
  localStorage.setItem("theme", theme);
}

// 2. स्मार्ट बेस पाथ
function getBasePath() {
  const path = window.location.pathname;
  if (path.includes('/admin/') || path.includes('/teacher/') || path.includes('/student/')) {
    return '../';
  }
  return './';
}

// 3. साइडबार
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
      <a href="${base}student/share.html" class="${activePage==='share'?'active':''}">🔗 शेयर करें</a>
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
      <div class="brand" style="display:flex; align-items:center; gap:10px; padding: 20px; border-bottom: 1px solid #1e293b;">
        <img src="${base}logo.jpg" alt="School Logo" style="height:42px; width:42px; border-radius:10px; object-fit:cover; border:2px solid #334155;">
        <div>
          <div style="font-size:1rem; font-weight:700; color:#fff;">GSSSL Portal</div>
          <div style="font-size:0.7rem; color:#94a3b8;">लछड़सर</div>
        </div>
      </div>

      <!-- 🔥 Download App बटन -->
      <div style="padding: 15px 15px 0 15px;">
        <button onclick="downloadApp()" style="width:100%; background: linear-gradient(135deg, #10b981, #059669); color:white; border:none; padding:12px; border-radius:10px; font-weight:700; cursor:pointer; display:flex; align-items:center; justify-content:center; gap:8px; box-shadow: 0 4px 12px rgba(16,185,129,0.3);">
          📲 ऐप इंस्टॉल करें
        </button>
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

// 4. लॉगआउट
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

// 5. PWA Install Prompt Handler
let deferredPrompt;
window.addEventListener('beforeinstallprompt', (e) => {
  e.preventDefault();
  deferredPrompt = e;
  // बटन को दिखाएँ (अगर छुपा हो)
  const installBtns = document.querySelectorAll('.install-app-btn');
  installBtns.forEach(btn => btn.style.display = 'flex');
});

window.downloadApp = async function() {
  if (deferredPrompt) {
    deferredPrompt.prompt();
    const { outcome } = await deferredPrompt.userChoice;
    if (outcome === 'accepted') {
      console.log('User accepted the install prompt');
    }
    deferredPrompt = null;
  } else {
    // अगर प्रॉम्प्ट उपलब्ध नहीं है
    if (window.matchMedia('(display-mode: standalone)').matches) {
      alert("✅ ऐप पहले से इंस्टॉल है और फुल-स्क्रीन मोड में चल रहा है!");
    } else {
      alert("📲 ऐप इंस्टॉल करने के लिए:\n\n• Android Chrome: मेनू (⋮) → 'Install App' या 'Add to Home screen'\n• iPhone Safari: Share (⬆️) → 'Add to Home Screen'\n\nइंस्टॉल के बाद यह बिल्कुल नेटिव ऐप की तरह फुल स्क्रीन में खुलेगा!");
    }
  }
};

// 6. Service Worker रजिस्ट्रेशन
if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('/sw.js').then((registration) => {
      console.log('✅ Service Worker registered:', registration.scope);
    }).catch((err) => {
      console.log('❌ Service Worker registration failed:', err);
    });
  });
}

// 7. पेज लोड होने पर
document.addEventListener("DOMContentLoaded", () => {
  const role = localStorage.getItem('gsssl_role') || 'guest';
  const filename = window.location.pathname.split("/").pop().replace(".html", "") || "index";
  
  // होम और लॉगिन पर साइडबार न दिखे
  if (filename === 'index' || filename === 'login') return;
  
  // बैंक फोल्डर के अंदर साइडबार न दिखे
  if (window.location.pathname.includes('/bank/')) return;

  renderSidebar(role, filename);
});