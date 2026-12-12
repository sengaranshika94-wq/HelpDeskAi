import test from "node:test";
import assert from "node:assert/strict";
import { io } from "socket.io-client";
import { createHmac, randomUUID } from "node:crypto";
import { once } from "node:events";
import { setTimeout as wait } from "node:timers/promises";
import mongoose from "mongoose";

test("company, team, chat, routing and resolution", {
  skip: !process.env.TEST_MONGO_URI && "Set TEST_MONGO_URI to run database integration",
}, async (t) => {
  const uri = new URL(process.env.TEST_MONGO_URI);
  const database = "helpdesk_test_" + randomUUID().replaceAll("-", "");
  uri.pathname = "/" + database;
  process.env.MONGO_URI = uri.href;
  process.env.JWT_SECRET = randomUUID();
  process.env.GROQ_API_KEY = "";
  process.env.PORT = "0";
  const { server, stopJobs } = await import("../server.js");
  if (!server.listening) await once(server, "listening");
  let staffSocket;
  t.after(async () => {
    staffSocket?.disconnect();
    await stopJobs();
    server.close();
    if (mongoose.connection.name === database) await mongoose.connection.dropDatabase();
    await mongoose.disconnect();
  });
  const base = `http://127.0.0.1:${server.address().port}/api`;
  async function request(path, token, body, status = 200, method = body ? "POST" : "GET", headers = {}) {
    const response = await fetch(base + path, {
      method,
      headers: { "Content-Type": "application/json", ...(token && { Authorization: "Bearer " + token }), ...headers },
      body: JSON.stringify(body),
    });
    const data = await response.json();
    assert.equal(response.status, status, method + " " + path + " " + (data.message || ""));
    return data;
  }
  const account = (name) => ({ companyName: name, name, email: name + "@example.com", password: randomUUID() });
  const admin = await request("/auth/signup", null, account("one"), 201);
  const other = await request("/auth/signup", null, account("two"), 201);
  const companyId = admin.company.id;
  const agent = account("agent");
  staffSocket = io(base.slice(0, -4), { auth: { token: admin.token }, reconnection: false });

  await once(staffSocket, "connect", { signal: AbortSignal.timeout(5000) });
  const signal = once(staffSocket, "refresh", { signal: AbortSignal.timeout(10000) });
  const teammate = account("teammate");
  const member = await request("/users", admin.token, agent, 201);
  const staff = await request("/auth/login", null, agent);
  await request("/users/faqs", admin.token, { question: "Store opening hours", answer: "9 am" }, 200);
  const create = (content) => request("/tickets", null, {
    companyId, customerName: "Guest", subject: content, firstMessage: content, saveFirstMessage: true,
  }, 201);
  const ticket = await create("Store opening hours");
  await signal;
  const ticketId = ticket._id;
  const path = "/tickets/" + ticketId;
  const chat = () => request("/messages/customer/" + ticketId, null, undefined, 200, "GET",
    { "X-Guest-Token": ticket.guestToken });
  async function eventually(check) {
    for (let attempt = 0; attempt < 60; attempt++) {
      if (await check()) return;
      await wait(50);
    }
    assert.fail("Timed out waiting for background work");
  }
  await eventually(async () => (await chat()).length === 2);
  assert.match((await chat())[1].content, /9 am/);
  await eventually(async () => (await request(path, admin.token)).assignedTo?._id === member.id);
  const queue = await request("/tickets?search=opening&page=1", staff.token);
  assert.equal(queue.length, 1);
  assert.equal(queue[0].guestToken, undefined);
  await request(path, other.token, undefined, 404);
  await request("/users", admin.token, teammate, 201);
  const second = await request("/auth/login", null, teammate);
  await request(path, second.token, undefined, 404);
  await request("/messages/ticket/" + ticketId, second.token, undefined, 404);
  await request("/ai/suggest-reply", second.token, { ticketId }, 404);
  assert.equal((await request("/ai/suggest-reply", staff.token, { ticketId })).reply, "9 am");
  const realFetch = globalThis.fetch;
  const mockGroq = t.mock.method(globalThis, "fetch", (url, options) => {
    if (!url.startsWith("https://api.groq.com/")) return realFetch(url, options);
    const content = JSON.stringify({ reply: "Our store opens at 9 am." });
    return Response.json({ choices: [{ message: { content } }] });
  });
  process.env.GROQ_API_KEY = "test-only";
  const draft = await request("/ai/suggest-reply", staff.token, { ticketId });
  assert.equal(draft.reply, "Our store opens at 9 am.");
  process.env.GROQ_API_KEY = "";
  mockGroq.mock.restore();
  await request("/messages", staff.token, { ticketId, content: "Happy to help" }, 201);
  assert.equal((await request(path, admin.token)).status, "in-progress");
  await request(path, admin.token, { assignedTo: second.user.id }, 200, "PATCH");
  await request(path, staff.token, undefined, 404);
  await request("/users/" + second.user.id, admin.token, { isActive: false }, 200, "PATCH");
  await request("/tickets", second.token, undefined, 401);
  assert.equal((await request(path, admin.token)).assignedTo._id, admin.user.id);
  await request(path, admin.token, { status: "resolved" }, 200, "PATCH");
  await request("/messages/customer", null, { ticketId, companyId, guestToken: ticket.guestToken, content: "More" }, 409);
  await request("/workspace/rating/" + ticketId, null, { guestToken: ticket.guestToken, rating: 5 });
  await request("/workspace/rating/" + ticketId, null, { guestToken: ticket.guestToken, rating: 4 }, 409);
  const metrics = await request("/workspace", admin.token);
  assert.equal(metrics.rating, 5);
  assert.equal(metrics.team[0].count, 1);
  assert.ok(metrics.responseMs >= 0);
  await request("/workspace/sla", admin.token, { minutes: 15 }, 200, "PATCH");
  const upload = await fetch(base + "/workspace/articles", {
    method: "POST", headers: { Authorization: "Bearer " + admin.token, "Content-Type": "application/json" },
    body: JSON.stringify({ title: "Warranty", text: "We cover batteries for two years." }),
  });
  assert.equal(upload.status, 201);
  assert.equal((await request("/workspace", other.token)).articles.length, 0);
  const attachment = { name: "note.txt", data: Buffer.from("Test note").toString("base64") };
  const attached = await request("/tickets", null, {
    companyId, customerName: "Guest", subject: "Angry", firstMessage: "I am angry",
    saveFirstMessage: true, language: "Hindi", attachment,
  }, 201);
  assert.equal(attached.initialMessage.attachment.data, attachment.data);
  assert.equal(attached.language, "Hindi");
  await request("/tickets", null, { attachment: { ...attachment, name: "note.png" } }, 400);
  await eventually(async () => (await request("/tickets/" + attached._id, admin.token)).sentiment === "negative");
  const Ticket = mongoose.model("Ticket");
  await Ticket.updateOne({ _id: attached._id }, { dueAt: new Date(0) });
  const { escalate } = await import("../services/jobs.js");
  await escalate();
  const late = await request("/tickets/" + attached._id, admin.token);
  assert.equal(late.priority, "urgent");
  assert.equal(late.assignedTo._id, admin.user.id);
  assert.ok(late.escalatedAt);
  await request("/users/settings/ai", admin.token, { aiEnabled: false }, 200, "PATCH");
  assert.equal((await request("/users/stats", admin.token)).agentCount, 1);
  const urgent = await create("Urgent refund");
  await eventually(async () => (await request("/tickets/" + urgent._id, admin.token)).assignedTo?._id === admin.user.id);
  await request("/ai/suggest-reply", admin.token, { ticketId: urgent._id }, 409);
  await mongoose.model("Ticket").insertMany(Array.from({ length: 101 }, (_, index) => ({
    companyId, customerName: "Guest", subject: "Batch " + index, guestToken: randomUUID(),
  })));
  const pageTwo = await request("/tickets?search=Batch&page=2", admin.token);
  assert.equal(pageTwo.length, 1);
  await request(path, admin.token, undefined, 200, "DELETE");
  assert.equal(await mongoose.model("Message").countDocuments({ ticketId }), 0);

  // Exercise the real SDK and webhook verifier with an isolated transport.
  const sent = [];
  let deliveryAttempts = 0;
  const key = Buffer.from(randomUUID());
  Object.assign(process.env, {
    RESEND_API_KEY: "re_test", RESEND_WEBHOOK_SECRET: "whsec_" + key.toString("base64"),
    MAIL_FROM: "staff@example.com", MAIL_REPLY_TO: "support@example.com",
    EMAIL_COMPANY_ID: companyId, RESEND_BASE_URL: "https://resend.test",
  });
  t.mock.method(globalThis, "fetch", async (url, options) => {
    if (url.startsWith(base)) return realFetch(url, options);
    if (url.includes("/emails/receiving/")) return Response.json({
      from: "Guest <user@example.com>", to: ["support@example.com"], subject: "Question", text: "Need help",
    });
    assert.equal(url, "https://resend.test/emails");
    const email = JSON.parse(options.body);
    if (email.text === "We can help" && ++deliveryAttempts === 1) {
      return Response.json({ message: "Retry" }, { status: 503 });
    }
    sent.push(email);
    return Response.json({ id: randomUUID() });
  });
  await request("/account/verify", admin.token, {});
  const confirmation = () => Object.fromEntries(new URLSearchParams(new URL(sent.at(-1).text.split("\n").at(-1)).hash.slice(1)));
  const verify = confirmation();
  await request("/account/confirm", null, verify);
  await request("/account/confirm", null, verify, 400);
  assert.equal((await request("/auth/me", admin.token)).verified, true);
  const body = JSON.stringify({ type: "email.received", data: { email_id: randomUUID() } });
  const timestamp = String(Math.floor(Date.now() / 1000));
  const signature = createHmac("sha256", key).update("evt." + timestamp + "." + body).digest("base64");
  const inbound = (sig) => fetch(base + "/inbound/email", {
    method: "POST", body, headers: { "Content-Type": "application/json",
      "svix-id": "evt", "svix-timestamp": timestamp, "svix-signature": "v1," + sig },
  });
  assert.equal((await inbound("bad")).status, 400);
  assert.equal((await inbound(signature)).status, 200);
  assert.equal((await inbound(signature)).status, 200);
  const email = await Ticket.findOne({ companyId, channel: "email" });
  assert.equal(await mongoose.model("Message").countDocuments({ ticketId: email._id }), 1);
  await request("/messages", admin.token, { ticketId: email.id, content: "We can help" }, 201);
  const Message = mongoose.model("Message");
  await eventually(() => Message.exists({ ticketId: email._id, sender: "agent", attempts: 1,
    jobAt: { $lt: new Date(Date.now() + 15000) } }));
  await Message.updateOne({ ticketId: email._id, sender: "agent" }, { jobAt: new Date() });
  await eventually(() => sent.some((item) => item.text === "We can help"));
  assert.equal(deliveryAttempts, 2);
  await request("/account/forgot", null, { email: admin.user.email });
  const reset = { ...confirmation(), password: randomUUID() };
  await request("/account/confirm", null, reset);
  await request("/account/confirm", null, reset, 400);
  await request("/auth/me", admin.token, undefined, 401);
  await request("/auth/login", null, { email: admin.user.email, password: reset.password });
});
