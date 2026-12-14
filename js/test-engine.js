// js/test-engine.js

let currentStep = 1;
let selectedSubject = null;
let selectedChapters = [];
let allQuestions = [];
let currentQIndex = 0;
let studentAnswers = {}; 
let timerInterval = null;
let timeLeft = 0;
let examConfig = {};
let chaptersData = {};

document.addEventListener("DOMContentLoaded", async () => {
  document.querySelector('.sidebar nav a[href*="test.html"]')?.classList.add('active');
  try {
    const res = await fetch('../data/chapters.json');
    chaptersData = await res.json();
    renderSubjects();
    const studentName = localStorage.getItem('gsssl_student_name') || 'अज्ञात छात्र';
    document.getElementById('exStudentName').innerText = studentName;
  } catch (err) {
    alert("अध्याय लोड करने में त्रुटि!");
  }
});

function renderSubjects() {
  const container = document.getElementById('subjectList');
  container.innerHTML = '';
  for (const key in chaptersData) {
    const sub = chaptersData[key];
    const div = document.createElement('div');
    div.className = 'subject-card';
    if (selectedSubject === key) div.classList.add('selected');
    div.innerHTML = `<h3 style="margin-bottom:5px; color:var(--accent);">${sub.hi}</h3><p style="font-size:0.9rem; color:var(--muted);">${sub.en}</p>`;
    div.onclick = () => {
      document.querySelectorAll('.subject-card').forEach(c => c.classList.remove('selected'));
      div.classList.add('selected');
      selectedSubject = key;
      document.getElementById('btnStep1').disabled = false;
    };
    container.appendChild(div);
  }
}

function updateProgressBar(step) {
  document.querySelectorAll('.step-item').forEach((el, i) => {
    el.classList.remove('active', 'done');
    if (i + 1 === step) el.classList.add('active');
    else if (i + 1 < step) el.classList.add('done');
  });
}

function nextStep(step) {
  document.querySelectorAll('.setup-step').forEach(el => el.classList.remove('active'));
  document.getElementById(`step${step}`).classList.add('active');
  updateProgressBar(step);
  
  if (step === 2) {
    renderChapters();
    // चैप्टर सर्च बॉक्स रीसेट करें
    const searchInput = document.getElementById('chapterSearch');
    if(searchInput) searchInput.value = '';
  } else if (step === 3) {
    const checked = document.querySelectorAll('.chapter-card input:checked');
    if (checked.length === 0) {
      alert("कृपया कम से कम एक अध्याय चुनें!");
      document.getElementById('step3').classList.remove('active');
      document.getElementById('step2').classList.add('active');
      updateProgressBar(2);
      return;
    }
    selectedChapters = Array.from(checked).map(cb => parseInt(cb.value));
  }
  currentStep = step;
}

function renderChapters() {
  const container = document.getElementById('chapterList');
  container.innerHTML = '';
  if (!selectedSubject) return;
  const chapters = chaptersData[selectedSubject].chapters;
  chapters.forEach(ch => {
    const label = document.createElement('label');
    label.className = 'chapter-card';
    label.innerHTML = `<input type="checkbox" value="${ch.id}"> <span>${ch.hi}</span>`;
    container.appendChild(label);
  });
}

function filterChapters() {
  const query = document.getElementById('chapterSearch').value.toLowerCase();
  document.querySelectorAll('.chapter-card').forEach(card => {
    const text = card.innerText.toLowerCase();
    card.style.display = text.includes(query) ? 'flex' : 'none';
  });
}

function selectAllChapters(select) {
  document.querySelectorAll('.chapter-card input').forEach(cb => {
    // केवल दिख रहे (search filtered) चैप्टर्स को ही सेलेक्ट करें
    if(cb.parentElement.style.display !== 'none') {
      cb.checked = select;
    }
  });
}

async function startExam() {
  if (localStorage.getItem('gsssl_profile_complete') !== 'true') {
    alert("कृपया परीक्षा शुरू करने से पहले अपनी प्रोफाइल (नाम और फोन नंबर) पूरी करें!");
    window.location.href = 'profile.html';
    return;
  }

  const btn = document.querySelector('#step3 .btn-success');
  btn.innerText = "लोड हो रहा है...";
  btn.disabled = true;

  const level = document.getElementById('levelSelect').value;
  const mode = document.getElementById('modeSelect').value;
  const qCount = parseInt(document.getElementById('qCount').value);
  const timeLimit = parseInt(document.getElementById('timeLimit').value);

  examConfig = { subject: selectedSubject, chapters: selectedChapters, level, mode, timeLimit };

  let qs = await window.loadQuestions(selectedSubject, selectedChapters, level);
  
  if (!qs || qs.length === 0) {
    alert("इन अध्यायों में कोई प्रश्न नहीं मिला!\n\nसंभावित कारण:\n1. आपकी txt फाइल का नाम गलत है (उदा: ch1.txt होना चाहिए)।\n2. txt फाइल के अंदर का फॉर्मेट गलत है।\n3. चुने गए लेवल (Level) के प्रश्न उस फाइल में नहीं हैं।");
    btn.innerText = "🚀 परीक्षा शुरू करें";
    btn.disabled = false;
    return;
  }

  const pastIds = JSON.parse(localStorage.getItem('gsssl_past_questions') || '[]');
  let newQs = qs.filter(q => !pastIds.includes(q.id));
  let oldQs = qs.filter(q => pastIds.includes(q.id));

  function shuffle(array) {
    for (let i = array.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [array[i], array[j]] = [array[j], array[i]];
    }
    return array;
  }

  newQs = shuffle(newQs);
  oldQs = shuffle(oldQs);
  let finalQs = [...newQs, ...oldQs].slice(0, qCount);
  
  const currentIds = finalQs.map(q => q.id);
  let updatedPastIds = [...new Set([...pastIds, ...currentIds])];
  if (updatedPastIds.length > 500) updatedPastIds = updatedPastIds.slice(-500);
  localStorage.setItem('gsssl_past_questions', JSON.stringify(updatedPastIds));

  allQuestions = finalQs;
  currentQIndex = 0;
  studentAnswers = {};
  
  document.getElementById('setupSection').style.display = 'none';
  document.getElementById('examSection').style.display = 'block';
  document.getElementById('exSubjectName').innerText = chaptersData[selectedSubject].hi;

  renderPallet();
  renderQuestion(0);

  timeLeft = timeLimit * 60;
  startTimer();
}

function startTimer() {
  updateTimerDisplay();
  timerInterval = setInterval(() => {
    timeLeft--;
    updateTimerDisplay();
    if (timeLeft <= 0) {
      clearInterval(timerInterval);
      document.getElementById('submitModal').classList.add('show');
      document.querySelector('.modal-icon').innerText = "⏰";
      document.querySelector('.modal-content h3').innerText = "समय समाप्त हो गया!";
      document.querySelector('.modal-content p').innerText = "आपकी परीक्षा स्वतः जमा की जा रही है।";
      document.querySelector('.modal-actions .btn-cancel').style.display = 'none';
      document.querySelector('.modal-actions .btn-confirm').innerText = "परिणाम देखें";
      setTimeout(() => { confirmSubmit(true); }, 3000);
    }
  }, 1000);
}

function updateTimerDisplay() {
  const m = Math.floor(timeLeft / 60).toString().padStart(2, '0');
  const s = (timeLeft % 60).toString().padStart(2, '0');
  const el = document.getElementById('timerDisplay');
  el.innerText = `${m}:${s}`;
  if (timeLeft < 60) el.style.color = '#ef4444'; 
}

function renderQuestion(index) {
  if (index < 0 || index >= allQuestions.length) return;
  currentQIndex = index;
  const q = allQuestions[index];
  const box = document.getElementById('questionBox');
  
  let html = `<div class="q-text" style="font-size:1.1rem; font-weight:600; margin-bottom:15px;">प्रश्न ${index+1}. ${q.question}</div>`;
  
  if (q.type === 'mcq') {
    html += `<div class="options-list" style="display:flex; flex-direction:column; gap:10px;">`;
    q.options.forEach((opt, i) => {
      const letter = String.fromCharCode(65 + i);
      const isChecked = studentAnswers[index] === letter ? 'checked' : '';
      html += `
        <label class="option-label" style="display:flex; align-items:center; gap:10px; padding:12px; border:1px solid var(--border); border-radius:8px; cursor:pointer;">
          <input type="radio" name="q${index}" value="${letter}" ${isChecked} onchange="saveAnswer(${index}, '${letter}')">
          <span><strong>${letter})</strong> ${opt}</span>
        </label>
      `;
    });
    html += `</div>`;
  } else {
    const val = studentAnswers[index] || '';
    html += `<input type="text" placeholder="अपना उत्तर यहाँ लिखें..." value="${val}" oninput="saveAnswer(${index}, this.value)" style="padding:15px; font-size:1.1rem; width:100%; border:1px solid var(--border); border-radius:8px;">`;
  }

  if (examConfig.mode === 'PRACTICE' && studentAnswers[index] !== undefined) {
    let isCorrect = false;
    const uAns = studentAnswers[index]; 
    const cAns = q.answer; 
    
    if (q.type === 'mcq') {
      const selectedOptionText = q.options[uAns.charCodeAt(0) - 65];
      isCorrect = (selectedOptionText === cAns);
    } else {
      isCorrect = (uAns.toLowerCase().trim() === cAns.toLowerCase().trim());
    }

    html += `<div style="margin-top:15px; padding:15px; border-radius:8px; background:${isCorrect ? '#dcfce7' : '#fee2e2'}; color:${isCorrect ? '#166534' : '#991b1b'}; border-left: 4px solid ${isCorrect ? 'var(--success)' : 'var(--danger)'};">
      <strong style="font-size:1.1rem;">${isCorrect ? '✅ सही उत्तर!' : '❌ गलत उत्तर।'}</strong>
      <div style="margin-top:5px;">सही उत्तर है: <strong>${cAns}</strong></div>
    </div>`;
  }

  box.innerHTML = html;
  document.getElementById('prevBtn').disabled = (index === 0);
  document.getElementById('nextBtn').innerText = (index === allQuestions.length - 1) ? 'अंतिम' : 'अगला ▶';
}

function saveAnswer(qIndex, value) {
  studentAnswers[qIndex] = value;
  renderPallet(); 
  if (examConfig.mode === 'PRACTICE') renderQuestion(qIndex); 
}

function prevQuestion() { renderQuestion(currentQIndex - 1); }
function nextQuestion() { 
  if (currentQIndex < allQuestions.length - 1) renderQuestion(currentQIndex + 1);
  else submitExam(false);
}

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

function submitExam(isAuto = false) {
  if (isAuto) {
    confirmSubmit(true);
    return;
  }
  document.querySelector('.modal-icon').innerText = "⚠️";
  document.querySelector('.modal-content h3').innerText = "क्या आप परीक्षा जमा करना चाहते हैं?";
  document.querySelector('.modal-content p').innerText = "जमा करने के बाद आप अपने उत्तर नहीं बदल पाएंगे।";
  document.querySelector('.modal-actions .btn-cancel').style.display = 'block';
  document.querySelector('.modal-actions .btn-confirm').innerText = "हाँ, जमा करें";
  document.getElementById('submitModal').classList.add('show');
}

function closeSubmitModal() {
  document.getElementById('submitModal').classList.remove('show');
}

function confirmSubmit(isAuto = false) {
  closeSubmitModal();
  clearInterval(timerInterval);

  let score = 0;
  const review = allQuestions.map((q, i) => {
    const uAns = studentAnswers[i] || '';
    let isCorrect = false;
    
    if (q.type === 'mcq') {
      const selectedOptionText = q.options[uAns.charCodeAt(0) - 65];
      isCorrect = (selectedOptionText === q.answer);
    } else {
      isCorrect = (uAns.trim().toLowerCase() === q.answer.trim().toLowerCase());
    }

    if (isCorrect) score++;
    return { ...q, userAnswer: uAns, isCorrect };
  });

  const finalResult = {
    subject: chaptersData[selectedSubject].hi, subjectKey: selectedSubject,
    chapters: selectedChapters, score: score, total: allQuestions.length,
    percent: Math.round((score / allQuestions.length) * 100),
    timeTaken: (examConfig.timeLimit * 60) - timeLeft, reviewData: review, mode: examConfig.mode
  };

  sessionStorage.setItem('gsssl_current_result', JSON.stringify(finalResult));
  window.location.href = 'result.html';
}