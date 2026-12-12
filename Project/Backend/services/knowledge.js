import { complete } from "./groq.js";

const terms = (text) => new Set(text.toLowerCase().match(/[\p{L}\p{N}]{3,}/gu) || []);

export function retrieve(articles, query) {
  const words = terms(query);
  const passages = [];
  for (const article of articles) {
    for (let offset = 0; offset < article.text.length; offset += 800) {
      const text = article.text.slice(offset, offset + 1000);
      const tokens = terms(article.title + " " + text);
      const score = [...words].filter((word) => tokens.has(word)).length;
      if (score) passages.push({ title: article.title, text, score });
    }
  }
  return passages.sort((a, b) => b.score - a.score).slice(0, 3);
}

export async function answerFromDocs(articles, question, language) {
  if (!articles.length) return null;
  let passages = retrieve(articles, question);
  if (!passages.length) {
    const translation = await complete("Translate to English for document search. Return field query.", { question });
    if (typeof translation?.query === "string") passages = retrieve(articles, translation.query);
  }
  if (!passages.length) return null;
  const answer = await complete(
    "Answer only using the provided excerpts. Use requested language or match the question for Auto. Return fields reply, source (zero-based index) and quote (exact supporting text at least 8 characters). Return null reply if unsupported.",
    { question, passages, language },
  );
  const source = passages[answer?.source];
  if (!Number.isInteger(answer?.source) || !source || typeof answer.quote !== "string" ||
      answer.quote.length < 8 || !source.text.includes(answer.quote) ||
      typeof answer.reply !== "string" || !answer.reply.trim()) return null;
  return answer.reply.slice(0, 4500) + "\n— " + source.title;
}

export async function localize(reply, question, language) {
  if (language === "English" || (language === "Auto" && /^[\x00-\x7F]+$/.test(question))) return reply;
  const result = await complete(
    "Translate the supplied reply faithfully into the selected language. For Auto match the question. Preserve facts and numbers. Return field reply.",
    { reply, question, language },
  );
  return typeof result?.reply === "string" && result.reply.trim() ? result.reply.slice(0, 5000) : reply;
}

export async function sentiment(text, enabled) {
  const labels = ["negative", "neutral", "positive"];
  if (enabled) {
    const result = await complete("Classify customer sentiment. Return field sentiment.", { text, labels });
    if (labels.includes(result?.sentiment)) return result.sentiment;
  }
  if (/angry|frustrated|terrible|awful|worst|disappointed/i.test(text)) return "negative";
  return /great|thanks|excellent|happy/i.test(text) ? "positive" : "neutral";
}
