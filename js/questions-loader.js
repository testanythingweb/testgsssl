// js/questions-loader.js

const BANK_BASE = '../bank';

async function loadQuestionsFromTxt(subject, chapterId) {
  const url = `${BANK_BASE}/${subject}/tests/ch${chapterId}.txt`;
  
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

function parseQuestionText(text) {
  // Windows के \r\n को हटाकर सही \n करें
  text = text.replace(/\r\n/g, '\n');
  
  // तीन डैश (---) के आधार पर ब्लॉक में बांटें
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
    let answer = '';

    // 🔥 स्मार्ट पहचान (फिजिक्स वाले फॉर्मेट के लिए: [MCQ] [EASY])
    const headerMatch = lines[0].match(/\[(MCQ|FILL|FILL_BLANK)\]\s*\[(EASY|MEDIUM|HARD)\]/i);
    if (headerMatch) {
      type = headerMatch[1].toUpperCase();
      level = headerMatch[2].toUpperCase();
    }

    // बाकी लाइनों को पढ़ें
    for (let i = 0; i < lines.length; i++) {
      const line = lines[i];
      
      if (line.startsWith('ID:')) {
        questionId = line.replace('ID:', '').trim();
      } 
      // 🔥 बाकी 4 विषयों के फॉर्मेट के लिए (TYPE: MCQ)
      else if (line.startsWith('TYPE:')) {
        type = line.replace('TYPE:', '').trim().toUpperCase();
      } 
      else if (line.startsWith('DIFFICULTY:')) {
        level = line.replace('DIFFICULTY:', '').trim().toUpperCase();
      } 
      else if (line.startsWith('Q:')) {
        questionText = line.replace('Q:', '').trim();
      } 
      // 🔥 दोनों फॉर्मेट के विकल्पों को पकड़ें (A) और A:)
      else if (line.match(/^[A-D][:\)]/i)) {
        options.push(line.substring(2).trim());
      } 
      else if (line.startsWith('ANS:')) {
        answer = line.replace('ANS:', '').trim();
      }
    }

    if (!questionText || !answer || !type) continue;

    // FILL_BLANK को fill में बदलना
    let finalType = 'mcq';
    if (type.includes('FILL')) finalType = 'fill';

    questions.push({
      id: questionId || `${subject}_ch${chapterId}_${Math.random().toString(36).substr(2, 9)}`, 
      type: finalType,
      level: level,
      question: questionText,
      options: finalType === 'mcq' ? options : [],
      answer
    });
  }
  
  console.log(`लोड किए गए प्रश्न: ${questions.length}`);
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