import { test } from "node:test";
import assert from "node:assert/strict";
import { applicationCreateSchema, applicationUpdateSchema } from "./application.ts";

const valid = { company: "Gojek", role: "Frontend Intern" };

test("accepts a minimal valid payload", () => {
  const result = applicationCreateSchema.safeParse(valid);
  assert.equal(result.success, true);
  assert.equal(result.data?.status, "APPLIED");
});

test("rejects empty company", () => {
  assert.equal(applicationCreateSchema.safeParse({ ...valid, company: "" }).success, false);
});

test("trims whitespace-only company to invalid", () => {
  assert.equal(applicationCreateSchema.safeParse({ ...valid, company: "   " }).success, false);
});

test("rejects javascript: link", () => {
  assert.equal(
    applicationCreateSchema.safeParse({ ...valid, link: "javascript:alert(1)" }).success,
    false,
  );
});

test("rejects data: link", () => {
  assert.equal(
    applicationCreateSchema.safeParse({ ...valid, link: "data:text/html,<script>x</script>" }).success,
    false,
  );
});

test("accepts https link", () => {
  assert.equal(
    applicationCreateSchema.safeParse({ ...valid, link: "https://gojek.com/careers/1" }).success,
    true,
  );
});

test("accepts null link", () => {
  assert.equal(applicationCreateSchema.safeParse({ ...valid, link: null }).success, true);
});

test("rejects unknown status", () => {
  assert.equal(applicationCreateSchema.safeParse({ ...valid, status: "HIRED" }).success, false);
});

test("accepts each known status", () => {
  for (const status of ["APPLIED", "INTERVIEW", "OFFER", "REJECTED"]) {
    assert.equal(applicationCreateSchema.safeParse({ ...valid, status }).success, true);
  }
});

test("update schema allows partial payload without resetting status", () => {
  const result = applicationUpdateSchema.safeParse({ company: "Tokopedia" });
  assert.equal(result.success, true);
  assert.equal(result.data?.status, undefined);
});

test("update schema allows explicit status change", () => {
  const result = applicationUpdateSchema.safeParse({ status: "OFFER" });
  assert.equal(result.success, true);
  assert.equal(result.data?.status, "OFFER");
});

test("update schema still rejects a bad link", () => {
  assert.equal(applicationUpdateSchema.safeParse({ link: "javascript:alert(1)" }).success, false);
});
