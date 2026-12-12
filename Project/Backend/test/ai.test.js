import test from "node:test";
import assert from "node:assert/strict";
import { classify, matchFaq } from "../routes/ai.js";

const faqs = [{ question: "Store opening hours", answer: "9 am" }];

test("Groq JSON requests, validation and fallback", async (t) => {
  const original = process.env.GROQ_API_KEY;
  t.after(() => {
    if (original === undefined) delete process.env.GROQ_API_KEY;
    else process.env.GROQ_API_KEY = original;
  });
  process.env.GROQ_API_KEY = "test-only";
  let content = '{"category":"Shipping","priority":"low"}';
  const request = t.mock.method(globalThis, "fetch", async () =>
    Response.json({ choices: [{ message: { content } }] }));
  assert.deepEqual(await classify("Where", "is it?"), { category: "Shipping", priority: "low" });
  const [url, options] = request.mock.calls[0].arguments;
  assert.equal(url, "https://api.groq.com/openai/v1/chat/completions");
  assert.equal(options.headers.Authorization, "Bearer test-only");
  assert.equal(JSON.parse(options.body).response_format.type, "json_object");
  content = '{"index":0}';
  assert.equal(await matchFaq(faqs, "When do you open?"), faqs[0]);
  content = '{"index":90}';
  assert.equal(await matchFaq(faqs, "Unknown"), null);
  for (content of ["{}", "invalid JSON", '{"category":"Other","priority":"low"}']) {
    assert.deepEqual(await classify("urgent refund", ""), { category: "Billing", priority: "urgent" });
  }
  request.mock.mockImplementation(async () => { throw new DOMException("timeout", "TimeoutError"); });
  assert.equal((await classify("order", "")).category, "Shipping");
  request.mock.mockImplementation(async () => new Response(null, { status: 429 }));
  assert.equal((await classify("invoice", "")).category, "Billing");
  const count = request.mock.callCount();
  await classify("order", "", false);
  delete process.env.GROQ_API_KEY;
  assert.equal((await classify("bug", "")).category, "Technical");
  assert.equal(await matchFaq(faqs, "Store opening hours"), faqs[0]);
  assert.equal(request.mock.callCount(), count);
});

test("document grounding and language selection", async (t) => {
  const { answerFromDocs, localize } = await import("../services/knowledge.js");
  const articles = [{ title: "Warranty", text: "We cover batteries for two years." }];
  const original = process.env.GROQ_API_KEY;
  t.after(() => {
    if (original === undefined) delete process.env.GROQ_API_KEY;
    else process.env.GROQ_API_KEY = original;
  });
  process.env.GROQ_API_KEY = "mock";
  let result = { source: 0, reply: "Two years.", quote: "batteries for two years" };
  t.mock.method(globalThis, "fetch", async () => Response.json({
    choices: [{ message: { content: JSON.stringify(result) } }],
  }));
  assert.match(await answerFromDocs(articles, "How long for batteries?", "English"), /Warranty/);
  result.quote = "fabricated";
  assert.equal(await answerFromDocs(articles, "batteries", "English"), null);
  result = { reply: "Dos años" };
  assert.equal(await localize("Two years", "How long?", "Spanish"), "Dos años");
});
