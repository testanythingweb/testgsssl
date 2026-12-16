// js/test-engine.js में जोड़ें/बदलें

let questionStartTime = Date.now();
let questionTimes = {}; // { qIndex: seconds }

// renderQuestion() में सबसे पहले जोड़ें:
function renderQuestion(index) {
  if (index < 0 || index >= allQuestions.length) return;
  currentQIndex = index;
  questionStartTime = Date.now(); // 🔥 हर प्रश्न का समय शुरू
  // ... बाकी पुराना कोड ...
}

// saveAnswer() में समय रिकॉर्ड करें:
function saveAnswer(qIndex, value) {
  const timeSpent = Math.round((Date.now() - questionStartTime) / 1000);
  questionTimes[qIndex] = timeSpent;
  studentAnswers[qIndex] = value;
  renderPallet(); 
  if (examConfig.mode === 'PRACTICE') renderQuestion(qIndex); 
}

// confirmSubmit() में स्पीड एनालिसिस जोड़ें:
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
    return { ...q, userAnswer: uAns, isCorrect, timeSpent: questionTimes[i] || 0 };
  });

  // 🔥 स्पीड एनालिसिस
  const times = Object.values(questionTimes);
  const avgTime = times.length ? Math.round(times.reduce((a,b) => a+b, 0) / times.length) : 0;
  const fastestTime = times.length ? Math.min(...times) : 0;

  // 🔥 स्टैट्स अपडेट
  const percent = Math.round((score / allQuestions.length) * 100);
  if (typeof updateTestStats === 'function') {
    updateTestStats(percent, selectedSubject);
  }
  if (typeof saveSpeedData === 'function') {
    saveSpeedData(avgTime, fastestTime);
  }

  const finalResult = {
    subject: chaptersData[selectedSubject].hi, subjectKey: selectedSubject,
    chapters: selectedChapters, score: score, total: allQuestions.length,
    percent: percent,
    timeTaken: (examConfig.timeLimit * 60) - timeLeft,
    avgTime, fastestTime, // 🔥 नए फील्ड्स
    reviewData: review, mode: examConfig.mode
  };

  sessionStorage.setItem('gsssl_current_result', JSON.stringify(finalResult));
  window.location.href = 'result.html';
}