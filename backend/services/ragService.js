const fs = require('fs');
const path = require('path');
const https = require('https');
const http = require('http');
const pdfParse = require('pdf-parse');
const { GoogleGenerativeAI } = require('@google/generative-ai');
const cloudinary = require('../config/cloudinary');
const CourseChunk = require('../models/CourseChunk');

const STOPWORDS = new Set([
  'a','an','and','are','as','at','be','by','for','from','has','have','he','in','is','it','its',
  'of','on','or','that','the','to','was','were','will','with','what','when','where','which',
  'who','why','how','can','could','should','would','do','does','did','about','this','these',
  'those','into','your','you','me','my','we','our','they','their','explain','tell','give',
]);

function hasGeminiKey() {
  const key = process.env.GEMINI_API_KEY;
  return Boolean(key && key.trim() && !key.includes('your_gemini'));
}

function getGenAI() {
  if (!hasGeminiKey()) return null;
  return new GoogleGenerativeAI(process.env.GEMINI_API_KEY.trim());
}

// Parse Cloudinary URL for private signed fallback on 401/403
function parseCloudinaryUrl(url) {
  const match = url.match(/res\.cloudinary\.com\/[^/]+\/(raw|image|video)\/upload\/(?:v\d+\/)?(.+)$/);
  if (!match) return null;
  return {
    resourceType: match[1],
    publicId: decodeURIComponent(match[2].split('?')[0]),
  };
}

function fetchBufferRaw(targetUrl, redirectsLeft = 4) {
  return new Promise((resolve, reject) => {
    const client = targetUrl.startsWith('https') ? https : http;
    client.get(targetUrl, (res) => {
      if ([301, 302, 307, 308].includes(res.statusCode) && res.headers.location && redirectsLeft > 0) {
        res.resume();
        return resolve(fetchBufferRaw(res.headers.location, redirectsLeft - 1));
      }
      if (res.statusCode >= 400) {
        res.resume();
        const err = new Error(`HTTP ${res.statusCode}`);
        err.statusCode = res.statusCode;
        return reject(err);
      }
      const chunks = [];
      res.on('data', (c) => chunks.push(c));
      res.on('end', () => resolve(Buffer.concat(chunks)));
    }).on('error', reject);
  });
}

async function fetchPdfBuffer(contentUrl) {
  if (!contentUrl) return null;
  if (contentUrl.startsWith('/uploads/')) {
    const localPath = path.join(__dirname, '..', contentUrl);
    if (fs.existsSync(localPath)) return fs.readFileSync(localPath);
    return null;
  }
  try {
    return await fetchBufferRaw(contentUrl);
  } catch (err) {
    const parsed = parseCloudinaryUrl(contentUrl);
    if (parsed && (err.statusCode === 401 || err.statusCode === 403)) {
      const signedUrl = cloudinary.utils.private_download_url(
        parsed.publicId,
        '',
        { resource_type: parsed.resourceType, type: 'upload' }
      );
      return await fetchBufferRaw(signedUrl);
    }
    throw err;
  }
}

function cleanText(raw) {
  return String(raw || '')
    .replace(/\r/g, '')
    .replace(/AI-Powered E-Learning Platform\s*\|\s*[^\n]+/g, '')
    .replace(/Page \d+ of \d+/g, '')
    .replace(/[ \t]+/g, ' ')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}

function chunkText(rawText, chunkSize = 850, overlap = 150) {
  const text = cleanText(rawText);
  if (!text) return [];
  if (text.length <= chunkSize) return [text];

  const chunks = [];
  let start = 0;
  while (start < text.length) {
    let end = Math.min(start + chunkSize, text.length);
    if (end < text.length) {
      const snapNewline = text.lastIndexOf('\n', end);
      const snapPeriod = text.lastIndexOf('. ', end);
      const snapSpace = text.lastIndexOf(' ', end);
      const snap = Math.max(snapNewline, snapPeriod);
      if (snap > start + chunkSize * 0.45) {
        end = snap + 1;
      } else if (snapSpace > start + chunkSize * 0.5) {
        end = snapSpace + 1;
      }
    }
    const piece = text.slice(start, end).trim();
    if (piece) chunks.push(piece);
    if (end >= text.length) break;

    let nextStart = Math.max(end - overlap, start + 1);
    // Align nextStart to a clean word/line boundary so chunks don't start mid-word
    const nextBoundary = text.indexOf(' ', nextStart);
    if (nextBoundary !== -1 && nextBoundary < end) {
      nextStart = nextBoundary + 1;
    }
    start = nextStart;
  }
  return chunks;
}

function tokenize(text) {
  return String(text || '')
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, ' ')
    .split(/\s+/)
    .filter((w) => w.length > 1 && !STOPWORDS.has(w));
}

function cosineSimilarity(a, b) {
  if (!a?.length || !b?.length || a.length !== b.length) return 0;
  let dot = 0;
  let normA = 0;
  let normB = 0;
  for (let i = 0; i < a.length; i++) {
    dot += a[i] * b[i];
    normA += a[i] * a[i];
    normB += b[i] * b[i];
  }
  if (!normA || !normB) return 0;
  return dot / (Math.sqrt(normA) * Math.sqrt(normB));
}

async function generateEmbedding(text) {
  const genAI = getGenAI();
  if (!genAI) return null;
  for (const modelName of ['gemini-embedding-001', 'text-embedding-004']) {
    try {
      const model = genAI.getGenerativeModel({ model: modelName });
      const result = await model.embedContent(text);
      if (result?.embedding?.values?.length) {
        return result.embedding.values;
      }
    } catch {
      // try next embedding model or fall back gracefully
    }
  }
  return null;
}

/**
 * Extracts text from a Course's metadata, text lessons, and PDF lessons,
 * chunks it, optionally embeds via Gemini, and stores in CourseChunk.
 */
async function indexCourse(course) {
  const rawDocs = [];

  // 1. Course overview chunk
  const moduleTitles = (course.modules || []).map((m, i) => `Module ${i + 1}: ${m.title}`).join('\n');
  rawDocs.push({
    moduleTitle: 'Course Overview',
    lessonId: null,
    lessonTitle: course.title,
    sourceType: 'course',
    text: `Course: ${course.title}\nDescription: ${course.description}\nModules:\n${moduleTitles}`,
  });

  // 2. Lessons (text + PDF)
  let extractedLessons = 0;
  for (const mod of course.modules || []) {
    for (const lesson of mod.lessons || []) {
      if (lesson.type === 'text' && lesson.content) {
        rawDocs.push({
          moduleTitle: mod.title,
          lessonId: lesson._id,
          lessonTitle: lesson.title,
          sourceType: 'text',
          text: `Module: ${mod.title}\nLesson: ${lesson.title}\n\n${lesson.content}`,
        });
        extractedLessons++;
      } else if (lesson.type === 'pdf' && lesson.content) {
        try {
          const buf = await fetchPdfBuffer(lesson.content);
          if (buf) {
            const parsed = await pdfParse(buf);
            const pdfText = cleanText(parsed.text);
            if (pdfText) {
              rawDocs.push({
                moduleTitle: mod.title,
                lessonId: lesson._id,
                lessonTitle: lesson.title,
                sourceType: 'pdf',
                text: `Module: ${mod.title}\nLesson (PDF): ${lesson.title}\n\n${pdfText}`,
              });
              extractedLessons++;
            }
          }
        } catch (err) {
          console.warn(`PDF extract warning (${lesson.title}):`, err.message);
        }
      }
    }
  }

  // 3. Chunk all extracted documents
  const chunkRecords = [];
  for (const doc of rawDocs) {
    const pieces = chunkText(doc.text, 850, 150);
    pieces.forEach((piece, idx) => {
      chunkRecords.push({
        course: course._id,
        moduleTitle: doc.moduleTitle,
        lessonId: doc.lessonId,
        lessonTitle: doc.lessonTitle,
        sourceType: doc.sourceType,
        chunkIndex: idx,
        text: piece,
        embedding: [],
      });
    });
  }

  // 4. Optional dense embeddings if Gemini API key is configured (batched 10 at a time for speed)
  let embedded = false;
  if (hasGeminiKey() && chunkRecords.length > 0) {
    const BATCH_SIZE = 10;
    for (let i = 0; i < chunkRecords.length; i += BATCH_SIZE) {
      const batch = chunkRecords.slice(i, i + BATCH_SIZE);
      const vecs = await Promise.all(batch.map((rec) => generateEmbedding(rec.text)));
      vecs.forEach((vec, idx) => {
        if (vec) {
          batch[idx].embedding = vec;
          embedded = true;
        }
      });
      if (!vecs.some(Boolean)) break; // stop if key/quota unavailable
    }
  }

  // Replace previous chunks for this course atomically
  await CourseChunk.deleteMany({ course: course._id });
  if (chunkRecords.length > 0) {
    await CourseChunk.insertMany(chunkRecords);
  }

  return {
    chunkCount: chunkRecords.length,
    lessonCount: extractedLessons,
    mode: embedded ? 'vector+keyword' : 'keyword-bm25',
  };
}

function scoreKeywordOverlap(queryTokens, chunk, docFreq, totalDocs) {
  if (!queryTokens.length) return 0;
  const hayTokens = tokenize(`${chunk.moduleTitle} ${chunk.lessonTitle} ${chunk.text}`);
  if (!hayTokens.length) return 0;

  const tf = new Map();
  for (const t of hayTokens) {
    tf.set(t, (tf.get(t) || 0) + 1);
  }

  let score = 0;
  for (const qt of queryTokens) {
    const freq = tf.get(qt) || 0;
    if (freq > 0) {
      const df = docFreq.get(qt) || 1;
      const idf = Math.log(1 + (totalDocs - df + 0.5) / (df + 0.5));
      score += ((freq * 2.2) / (freq + 1.2 * (hayTokens.length / 120))) * Math.max(idf, 0.25);
    }
  }

  // Bonus if query matches lesson or module title directly
  const titleLower = `${chunk.moduleTitle} ${chunk.lessonTitle}`.toLowerCase();
  for (const qt of queryTokens) {
    if (titleLower.includes(qt)) score += 1.2;
  }
  return score;
}

async function retrieveTopChunks(courseId, question, topK = 4) {
  const chunks = await CourseChunk.find({ course: courseId }).lean();
  if (!chunks.length) return [];

  const queryTokens = tokenize(question);
  const docFreq = new Map();
  for (const c of chunks) {
    const uniq = new Set(tokenize(`${c.moduleTitle} ${c.lessonTitle} ${c.text}`));
    for (const t of uniq) {
      docFreq.set(t, (docFreq.get(t) || 0) + 1);
    }
  }

  const hasVectors = chunks.some((c) => Array.isArray(c.embedding) && c.embedding.length > 0);
  const queryVec = hasVectors ? await generateEmbedding(question) : null;

  const scored = chunks.map((c) => {
    const kwScore = scoreKeywordOverlap(queryTokens, c, docFreq, chunks.length);
    const vecScore =
      queryVec && Array.isArray(c.embedding) && c.embedding.length === queryVec.length
        ? cosineSimilarity(queryVec, c.embedding)
        : 0;

    // Combine semantic vector score + lexical BM25 score
    const combined = queryVec ? vecScore * 10 + kwScore * 0.4 : kwScore;
    return { chunk: c, score: combined };
  });

  scored.sort((a, b) => b.score - a.score);

  // If query tokens matched nothing at all, still return course overview + first chunks
  const top = scored.slice(0, topK);
  if (top.length > 0 && top[0].score <= 0) {
    return chunks.slice(0, Math.min(3, chunks.length));
  }
  return top.map((item) => item.chunk);
}

function buildExtractiveFallbackAnswer(course, question, retrievedChunks) {
  if (!retrievedChunks.length) {
    return `I couldn't find indexed text or PDF notes for **${course.title}** yet. Ask your admin to upload PDF or text lessons and click **Sync AI Tutor** in the Course Editor.`;
  }

  const lines = [
    `Based on the course material in **${course.title}**, here are the most relevant notes for your question:`,
    '',
  ];

  retrievedChunks.slice(0, 3).forEach((c, idx) => {
    const cleanExcerpt = c.text
      .replace(/^Course:.*?\n/i, '')
      .replace(/^Module:.*?\n/i, '')
      .replace(/^Lesson.*?:.*?\n+/i, '')
      .trim();
    const snippet = cleanExcerpt.length > 420 ? `${cleanExcerpt.slice(0, 420).trim()}…` : cleanExcerpt;
    lines.push(`**${idx + 1}. ${c.moduleTitle} — ${c.lessonTitle}**`);
    lines.push(snippet);
    lines.push('');
  });

  return lines.join('\n');
}

async function generateTutorAnswer(course, question, history = []) {
  // Auto-index if course hasn't been indexed yet
  const existingCount = await CourseChunk.countDocuments({ course: course._id });
  if (existingCount === 0) {
    await indexCourse(course);
  }

  const topChunks = await retrieveTopChunks(course._id, question, 4);
  const sources = [];
  const seenSource = new Set();
  for (const c of topChunks) {
    const key = `${c.moduleTitle}::${c.lessonTitle}`;
    if (!seenSource.has(key)) {
      seenSource.add(key);
      sources.push({
        moduleTitle: c.moduleTitle,
        lessonTitle: c.lessonTitle,
        sourceType: c.sourceType,
        snippet: c.text.slice(0, 180).trim() + (c.text.length > 180 ? '…' : ''),
      });
    }
  }

  const genAI = getGenAI();
  if (genAI && topChunks.length > 0) {
    const contextBlock = topChunks
      .map(
        (c, i) =>
          `[Source ${i + 1} | Module: ${c.moduleTitle} | Lesson: ${c.lessonTitle}]\n${c.text}`
      )
      .join('\n\n---\n\n');

    const recentChat = (history || [])
      .slice(-6)
      .map((m) => `${m.role === 'user' ? 'Student' : 'AI Tutor'}: ${m.content}`)
      .join('\n');

    const prompt = `You are a helpful, clear AI Tutor strictly scoped to the course "${course.title}".
Use ONLY the retrieved course material below to answer the student's question accurately and concisely.
- Always cite the exact Module / Lesson names when referencing facts.
- Format clearly with short paragraphs or bullet points.
- If the question is completely outside the course material provided, politely say it isn't covered in this course's indexed notes and suggest what topics ARE covered.

RETRIEVED COURSE CONTEXT:
${contextBlock}

${recentChat ? `RECENT CONVERSATION:\n${recentChat}\n` : ''}
STUDENT QUESTION:
${question}`;

    for (const modelName of ['gemini-2.5-flash', 'gemini-2.0-flash', 'gemini-1.5-flash']) {
      try {
        const model = genAI.getGenerativeModel({ model: modelName });
        const result = await model.generateContent(prompt);
        const text = result?.response?.text?.();
        if (text && text.trim()) {
          return {
            answer: text.trim(),
            sources,
            mode: `gemini (${modelName})`,
          };
        }
      } catch (err) {
        console.warn(`Gemini model ${modelName} error:`, err.message);
      }
    }
  }

  return {
    answer: buildExtractiveFallbackAnswer(course, question, topChunks),
    sources,
    mode: 'extractive-rag',
  };
}

module.exports = {
  indexCourse,
  generateTutorAnswer,
  hasGeminiKey,
};
