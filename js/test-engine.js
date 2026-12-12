// js/test-engine.js

let currentStep = 1;
let selectedSubject = null;
let selectedChapters = [];
let allQuestions = [];
let currentQIndex = 0;
let studentAnswers = {}; // { qIndex: 'answer' }
let timerInterval = null;
let timeLeft = 0;
let examConfig = {};

// अध्याय डेटा ग्लोबल वेरिएबल में सेव करें
let chaptersData = {};

// पेज लोड होने पर डेटा लाएं
document.addEventListener("DOMContentLoaded", async () => {
  // Sidebar को एक्टिवेट करें
  document.querySelector('.sidebar nav a[href="test.html"]')?.classList.add('active');

  // chapters.json लोड करें
  try {
    const res = await fetch('../data/chapters.json');
    chaptersData = await res.json();
    renderSubjects();
    
    // यदि लोकल स्टोरेज में छात्र का नाम है तो लें
    const studentName = localStorage.getItem('gsssl_student_name') || 'अज्ञात छात्र';
    document.getElementById('exStudentName').innerText = studentName;
  } catch (err) {
    alert("अध्याय लोड करने में त्रुटि!");
  }
});

// --- STEP 1: SUBJECTS ---
function renderSubjects() {
  const container = document.getElementById('subjectList');
  container.innerHTML = '';
  for (const key in chaptersData) {
    const sub = chaptersData[key];
    const div = document.createElement('div');
    div.className = 'card subject-card';
    div.innerHTML = `<h3>${sub.hi}</h3><p style="font-size:0.8rem;color:var(--muted);">${sub.en}</p>`;
    div.onclick = () => {
      document.querySelectorAll('.subject-card').forEach(c => c.style.borderColor = 'var(--border)');
      div.style.borderColor = 'var(--accent)';
      selectedSubject = key;
      document.getElementById('btnStep1').disabled = false;
    };
    container.appendChild(div);
  }
}

// --- STEP NAVIGATION ---
function nextStep(step) {
  document.querySelectorAll('.setup-step').forEach(el => el.classList.remove('active'));
  document.getElementById(`step${step}`).classList.add('active');
  
  if (step === 2) {
    renderChapters();
  } else if (step === 3) {
    // अध्याय चयन वैलिडेट करें
    const checked = document.querySelectorAll('.chapter-card input:checked');
    if (checked.length === 0) {
      alert("कृपया कम से कम एक अध्याय चुनें!");
      document.getElementById('step3').classList.remove('active');
      document.getElementById('step2').classList.add('active');
      return;
    }
    selectedChapters = Array.from(checked).map(cb => parseInt(cb.value));
  }
  currentStep = step;
}

// --- STEP 2: CHAPTERS ---
function renderChapters() {
  const container = document.getElementById('chapterList');
  container.innerHTML = '';
  if (!selectedSubject) return;

  const chapters = chaptersData[selectedSubject].chapters;
  chapters.forEach(ch => {
    const label = document.createElement('label');
    label.className = 'chapter-card';
    label.innerHTML = `<input type="checkbox" value="${ch.id}"> ${ch.hi}`;
    container.appendChild(label);
  });
}

function selectAllChapters(select) {
  document.querySelectorAll('.chapter-card input').forEach(cb => cb.checked = select);
}

// --- STEP 3: START EXAM ---
async function startExam() {
  const btn = document.querySelector('#step3 .btn-success');
  btn.innerText = "लोड हो रहा है...";
  btn.disabled = true;

  const level = document.getElementById('levelSelect').value;
  const mode = document.getElementById('modeSelect').value;
  const qCount = parseInt(document.getElementById('qCount').value);
  const timeLimit = parseInt(document.getElementById('timeLimit').value);

  examConfig = { 
    subject: selectedSubject, 
    chapters: selectedChapters, 
    level, 
    mode, 
    timeLimit 
  };

  // प्रश्न लोड करें (questions-loader.js से)
  let qs = await window.loadQuestions(selectedSubject, selectedChapters, level);
  
  if (!qs || qs.length === 0) {
    alert("इन अध्यायों में कोई प्रश्न नहीं मिला! (या txt फाइल अभी खाली है)");
    btn.innerText = "🚀 परीक्षा शुरू करें";
    btn.disabled = false;
    return;
  }

  // प्रश्नों को शफल करें और काउंट के अनुसार काटें
  qs = qs.sort(() => Math.random() - 0.5).slice(0, qCount);
  allQuestions = qs;
  currentQIndex = 0;
  studentAnswers = {};
  
  // UI बदलें
  document.getElementById('setupSection').style.display = 'none';
  document.getElementById('examSection').style.display = 'block';
  document.getElementById('exSubjectName').innerText = chaptersData[selectedSubject].hi;

  // पैलेट बनाएं
  renderPallet();
  renderQuestion(0);

  // टाइमर सेट करें
  timeLeft = timeLimit * 60;
  startTimer();
}

// --- TIMER ---
function startTimer() {
  updateTimerDisplay();
  timerInterval = setInterval(() => {
    timeLeft--;
    updateTimerDisplay();
    if (timeLeft <= 0) {
      clearInterval(timerInterval);
      alert("समय समाप्त! परीक्षा स्वतः जमा हो रही है।");
      submitExam(true);
    }
  }, 1000);
}

function updateTimerDisplay() {
  const m = Math.floor(timeLeft / 60).toString().padStart(2, '0');
  const s = (timeLeft % 60).toString().padStart(2, '0');
  const el = document.getElementById('timerDisplay');
  el.innerText = `${m}:${s}`;
  if (timeLeft < 60) el.style.color = '#ef4444'; // आखिरी मिनट में लाल
}

// --- QUESTION RENDER ---
function renderQuestion(index) {
  if (index < 0 || index >= allQuestions.length) return;
  currentQIndex = index;
  const q = allQuestions[index];
  const box = document.getElementById('questionBox');
  
  let html = `<div class="q-text">Q${index+1}. ${q.question}</div>`;
  
  if (q.type === 'mcq') {
    html += `<div class="options-list">`;
    q.options.forEach((opt, i) => {
      const letter = String.fromCharCode(65 + i); // A, B, C, D
      const isChecked = studentAnswers[index] === letter ? 'checked' : '';
      html += `
        <label class="option-label">
          <input type="radio" name="q${index}" value="${letter}" ${isChecked} onchange="saveAnswer(${index}, '${letter}')">
          <span><strong>${letter})</strong> ${opt}</span>
        </label>
      `;
    });
    html += `</div>`;
  } else {
    // Fill in the blanks
    const val = studentAnswers[index] || '';
    html += `
      <input type="text" placeholder="अपना उत्तर यहाँ लिखें..." value="${val}" 
             oninput="saveAnswer(${index}, this.value)" 
             style="padding:15px; font-size:1.1rem;">
    `;
  }

  // Practice Mode Logic
  if (examConfig.mode === 'PRACTICE' && studentAnswers[index] !== undefined) {
    const isCorrect = (q.type === 'mcq') ? (studentAnswers[index] === q.answer) : (studentAnswers[index].toLowerCase().trim() === q.answer.toLowerCase().trim());
    html += `<div style="margin-top:15px; padding:10px; border-radius:8px; background:${isCorrect ? '#dcfce7' : '#fee2e2'}; color:${isCorrect ? '#166534' : '#991b1b'};">
      <strong>${isCorrect ? '✅ सही उत्तर!' : '❌ गलत उत्तर।'}</strong> सही उत्तर है: ${q.answer}
    </div>`;
  }

  box.innerHTML = html;

  // Prev/Next Buttons
  document.getElementById('prevBtn').disabled = (index === 0);
  document.getElementById('nextBtn').innerText = (index === allQuestions.length - 1) ? 'अंतिम' : 'अगला ▶';
}

function saveAnswer(qIndex, value) {
  studentAnswers[qIndex] = value;
  renderPallet(); // पैलेट अपडेट करें
  if (examConfig.mode === 'PRACTICE') {
    renderQuestion(qIndex); // तुरंत रिजल्ट दिखाएं
  }
}

function prevQuestion() { renderQuestion(currentQIndex - 1); }
function nextQuestion() { 
  if (currentQIndex < allQuestions.length - 1) renderQuestion(currentQIndex + 1);
  else submitExam(false);
}

// --- PALLET ---
function renderPallet() {
  const pallet = document.getElementById('questionPallet');
  pallet.innerHTML = '';
  allQuestions.forEach((_, i) => {
    const btn = document.createElement('button');
    btn.className = `q-btn ${studentAnswers[i] !== undefined ? 'answered' : ''}`;
    btn.innerText = i + 1;
    btn.onclick = () => renderQuestion(i);
    pallet.appendChild(btn);
  });
}

// --- SUBMIT ---
function submitExam(isAuto = false) {
  if (!isAuto && !confirm("क्या आप वाकई परीक्षा जमा करना चाहते हैं?")) return;
  clearInterval(timerInterval);

  // रिजल्ट कैलकुलेट करें
  let score = 0;
  const review = allQuestions.map((q, i) => {
    const uAns = studentAnswers[i] || '';
    let isCorrect = false;
    if (q.type === 'mcq') {
      isCorrect = (uAns === q.answer);
    } else {
      isCorrect = (uAns.trim().toLowerCase() === q.answer.trim().toLowerCase());
    }
    if (isCorrect) score++;
    return { ...q, userAnswer: uAns, isCorrect };
  });

  const finalResult = {
    subject: chaptersData[selectedSubject].hi,
    subjectKey: selectedSubject,
    chapters: selectedChapters,
    score: score,
    total: allQuestions.length,
    percent: Math.round((score / allQuestions.length) * 100),
    timeTaken: (examConfig.timeLimit * 60) - timeLeft,
    reviewData: review,
    mode: examConfig.mode
  };

  // 1. Result Screen के लिए SessionStorage में सेव करें
  sessionStorage.setItem('gsssl_current_result', JSON.stringify(finalResult));
  
  // 2. Firebase में 1 Write (result.html पेज पर होगा, वहां Auth state देखेंगे)

  // पेज बदलें
  window.location.href = 'result.html';
}