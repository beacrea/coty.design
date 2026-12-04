import assert from "node:assert/strict";
import { test } from "node:test";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { fromZodError } from "zod-validation-error";
import * as schemas from "./schema";

const message = { id: "1", role: "user" as const, content: "Hello", timestamp: 1 };
const request = { messages: [message], userQuestion: "What does Coty do?" };

test("chat requests preserve defaults, optional fields, and valid history", () => {
  assert.deepEqual(schemas.chatRequestSchema.parse(request), { ...request, source: "user" });
  assert.equal(schemas.chatRequestSchema.parse({
    ...request, sessionId: "session", source: "test", chipTapped: "work",
  }).sessionId, "session");
});

test("invalid chat requests retain structured issues for HTTP 400 responses", () => {
  for (const input of [
    { ...request, userQuestion: "" },
    { ...request, userQuestion: "x".repeat(5001) },
    { ...request, sessionId: "x".repeat(65) },
    { ...request, source: "invalid" },
    { ...request, messages: [{ ...message, role: "system" }] },
  ]) {
    const result = schemas.chatRequestSchema.safeParse(input);
    assert.equal(result.success, false);
    if (!result.success) {
      const response = JSON.parse(JSON.stringify({ details: result.error.issues }));
      assert.ok(response.details.length > 0);
      assert.ok(response.details[0].path.length > 0);
      assert.equal(typeof response.details[0].code, "string");
      assert.match(fromZodError(result.error).message, /Validation error/);
    }
  }
  assert.equal(schemas.chatRequestSchema.safeParse({
    ...request, userQuestion: "x".repeat(5000), sessionId: "x".repeat(64),
  }).success, true);
});

test("all Drizzle insert schemas accept valid inputs, omit generated fields, and reject invalid types", () => {
  const cases: [z.ZodType, Record<string, unknown>][] = [
    [schemas.insertPersonaProfileSchema, { slug: "peer", name: "Peer", emphasisTags: ["work"] }],
    [schemas.insertSuggestionChipSchema, { text: "Work", signalPersona: "peer" }],
    [schemas.insertSignalKeywordSchema, { keyword: "design", personaSlug: "peer" }],
    [schemas.insertSessionSignalSchema, { sessionId: "session", signalType: "tap", signalValue: "work" }],
    [schemas.insertSessionPersonaSchema, { sessionId: "session" }],
    [schemas.insertEvaluationRunSchema, { hypothesis: "Test", metric: "quality" }],
    [schemas.insertKnowledgeModuleSchema, { slug: "work", title: "Work", content: "Example" }],
    [schemas.insertModuleKeywordSchema, { moduleId: 1, keyword: "design" }],
    [schemas.insertUserQuestionSchema, { question: "What do you do?" }],
    [schemas.insertQuestionModuleMatchSchema, { questionId: 1, moduleId: 1 }],
  ];
  for (const [schema, input] of cases) {
    assert.deepEqual(schema.parse({ ...input, id: 42, createdAt: new Date() }), input);
    assert.equal(schema.safeParse({}).success, false);
    const invalid = Object.fromEntries(Object.keys(input).map((key) => [key, {}]));
    assert.equal(schema.safeParse(invalid).success, false);
  }
});

test("stream events keep optional followups and reject malformed messages", () => {
  assert.equal(schemas.streamEventSchema.safeParse({ type: "delta", text: "Hello" }).success, true);
  assert.equal(schemas.streamEventSchema.safeParse({
    type: "followups", followups: [{ text: "More", query: "Tell me more" }],
  }).success, true);
  assert.equal(schemas.streamEventSchema.safeParse({ type: "unknown" }).success, false);
  assert.equal(schemas.messageSchema.safeParse({ ...message, timestamp: "now" }).success, false);
});

test("Hook Form resolver supports Zod 4 success and field errors", async () => {
  const resolver = zodResolver(schemas.chatRequestSchema);
  const options = { fields: {}, shouldUseNativeValidation: false };
  const valid = await resolver(request, {}, options);
  assert.deepEqual(valid.errors, {});
  assert.equal(valid.values.source, "user");
  const invalid = await resolver({ ...request, userQuestion: "" }, {}, options);
  assert.equal(invalid.errors.userQuestion?.type, "too_small");
});

test("patched Zod rejects oversized constrained collections before parsing elements", () => {
  let visits = 0;
  const element = z.preprocess((input) => { visits++; return input; }, z.string());
  const result = z.array(element).max(10).safeParse(new Array(10_000).fill(null));
  assert.equal(result.success, false);
  assert.equal(visits, 0);
  if (!result.success) {
    assert.equal(result.error.issues.length, 1);
    assert.equal(result.error.issues[0].code, "too_big");
  }
});
