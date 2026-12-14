// js/questions-loader.js

const BANK_BASE = '../bank';

async function loadQuestionsFromTxt(subject, chapterId) {
  const url = `${BANK_BASE}/${subject}/tests/ch${chapterId}.txt`;
  
  try {
    const res = await fetch(url);
    if (!res.ok) return [];
    const text = await res.text();
    return parseQuestionText(text);
  } catch (err) {
    console.error('प्रश्न लोड करने में विफल:', err);
    return [];
  }
}

function parseQuestionText(text) {
  text = text.replace(/\r\n/g, '\n');
  const blocks = text.split('---').map(b => b.trim()).filter(b => b.length > 0);
  const questions = [];

  for (const block of blocks) {
    const lines = block.split('\n').map(l => l.trim()).filter(l => l.length > 0);
    if (lines.length < 3) continue;

    let questionId = ''; 
    let type = '';
    let level = 'EASY';
    let questionText = '';
    const options = [];
    let rawAnswer = '';

    // स्मार्ट पहचान (फिजिक्स वाले फॉर्मेट के लिए)
    const headerMatch = lines[0].match(/\[(MCQ|FILL|FILL_BLANK)\]\s*\[(EASY|MEDIUM|HARD)\]/i);
    if (headerMatch) {
      type = headerMatch[1].toUpperCase();
      level = headerMatch[2].toUpperCase();
    }

    for (let i = 0; i < lines.length; i++) {
      const line = lines[i];
      
      if (line.startsWith('ID:')) {
        questionId = line.replace('ID:', '').trim();
      } 
      else if (line.startsWith('TYPE:')) {
        type = line.replace('TYPE:', '').trim().toUpperCase();
      } 
      else if (line.startsWith('DIFFICULTY:')) {
        level = line.replace('DIFFICULTY:', '').trim().toUpperCase();
      } 
      else if (line.startsWith('Q:')) {
        questionText = line.replace('Q:', '').trim();
      } 
      else if (line.match(/^[A-D][:\)]/i)) {
        options.push(line.substring(2).trim());
      } 
      else if (line.startsWith('ANS:')) {
        rawAnswer = line.replace('ANS:', '').trim();
      }
    }

    if (!questionText || !rawAnswer || !type) continue;

    let finalType = 'mcq';
    if (type.includes('FILL')) finalType = 'fill';

    // सही उत्तर का टेक्स्ट निकालें (अगर ANS: A है, तो A वाले विकल्प का टेक्स्ट उठाएं)
    let correctOptionText = rawAnswer;
    if (finalType === 'mcq' && rawAnswer.length === 1) {
      const index = rawAnswer.toUpperCase().charCodeAt(0) - 65; 
      if (options[index]) {
        correctOptionText = options[index]; 
      }
    }

    // 🔥 स्मार्ट शफलिंग (विकल्पों को रैंडम करें)
    let finalOptions = [...options];
    let finalAnswer = correctOptionText;

    if (finalType === 'mcq' && finalOptions.length > 1) {
      for (let i = finalOptions.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [finalOptions[i], finalOptions[j]] = [finalOptions[j], finalOptions[i]];
      }
      // सही उत्तर (टेक्स्ट) वही रहेगा, इसलिए हमें चिंता नहीं करनी
    }

    questions.push({
      id: questionId || `${subject}_ch${chapterId}_${Math.random().toString(36).substr(2, 9)}`, 
      type: finalType,
      level: level,
      question: questionText,
      options: finalType === 'mcq' ? finalOptions : [], // शफल किए गए विकल्प
      answer: finalAnswer // सही उत्तर (टेक्स्ट में)
    });
  }
  
  return questions;
}

async function loadQuestions(subject, chapterIds, level) {
  const all = [];
  for (const cid of chapterIds) {
    const qs = await loadQuestionsFromTxt(subject, cid);
    all.push(...qs);
  }
  if (level && level !== 'ALL') {
    return all.filter(q => q.level === level);
  }
  return all;
}

window.loadQuestions = loadQuestions;
window.loadQuestionsFromTxt = loadQuestionsFromTxt;