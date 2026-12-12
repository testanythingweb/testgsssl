// js/questions-loader.js

const BANK_BASE = '../bank';

/**
 * txt फ़ाइल पढ़ें और प्रश्न सूची में पार्स करें
 * @param {string} subject - विषय key (physics, chemistry...)
 * @param {string} chapterId - अध्याय संख्या (1, 2...)
 * @returns {Promise<Array>} प्रश्न सूची
 */
async function loadQuestionsFromTxt(subject, chapterId) {
  const url = `${BANK_BASE}/${subject}/tests/chapter${chapterId}.txt`;
  try {
    const res = await fetch(url);
    if (!res.ok) {
      console.warn(`प्रश्न फ़ाइल मौजूद नहीं है: ${url}`);
      return [];
    }
    const text = await res.text();
    return parseQuestionText(text);
  } catch (err) {
    console.error('प्रश्न लोड करने में विफल:', err);
    return [];
  }
}

/**
 * txt सामग्री को प्रश्न ऑब्जेक्ट सूची में पार्स करें
 */
function parseQuestionText(text) {
  const blocks = text.split('---').map(b => b.trim()).filter(b => b.length > 0);
  const questions = [];

  for (const block of blocks) {
    const lines = block.split('\n').map(l => l.trim()).filter(l => l.length > 0);
    if (lines.length < 2) continue;

    // पहली पंक्ति से प्रकार और कठिनाई स्तर पार्स करें
    const headerMatch = lines[0].match(/\[(MCQ|FILL)\]\s*\[(EASY|MEDIUM|HARD)\]/i);
    if (!headerMatch) continue;

    const type = headerMatch[1].toUpperCase() === 'MCQ' ? 'mcq' : 'fill';
    const level = headerMatch[2].toUpperCase();

    // प्रश्न और उत्तर निकालें
    let questionText = '';
    const options = [];
    let answer = '';

    for (let i = 1; i < lines.length; i++) {
      const line = lines[i];
      if (line.startsWith('Q:')) {
        questionText = line.substring(2).trim();
      } else if (line.match(/^[A-D]\)/)) {
        options.push(line.substring(2).trim());
      } else if (line.startsWith('ANS:')) {
        answer = line.substring(4).trim();
      }
    }

    if (!questionText || !answer) continue;

    questions.push({
      type,
      level,
      question: questionText,
      options: type === 'mcq' ? options : [],
      answer
    });
  }
  return questions;
}

/**
 * एक से अधिक अध्यायों से प्रश्न लोड और मर्ज करें, फिर कठिनाई स्तर के अनुसार फ़िल्टर करें
 */
async function loadQuestions(subject, chapterIds, level) {
  const all = [];
  for (const cid of chapterIds) {
    const qs = await loadQuestionsFromTxt(subject, cid);
    all.push(...qs);
  }
  // कठिनाई स्तर फ़िल्टर (यदि 'ALL' है तो सभी रखें)
  if (level && level !== 'ALL') {
    return all.filter(q => q.level === level);
  }
  return all;
}

// निर्यात करें (वैश्विक रूप में उपयोग के लिए)
window.loadQuestions = loadQuestions;
window.loadQuestionsFromTxt = loadQuestionsFromTxt;