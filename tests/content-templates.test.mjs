import test from "node:test";
import assert from "node:assert/strict";
import { contentPage, contentTemplates } from "../lib/content-templates/model.ts";
import { parsePage } from "../lib/puck/model.ts";

test("legacy themes and nested visual overrides cannot change fixed content templates", () => {
  const source = { root: { props: { primary: "#abcdef", headingFont: "serif", radius: 32, spacing: 80 } }, content: [
    { type: "Section", props: { id: "section", background: "primary", padding: 73, items: [
      { type: "Grid", props: { id: "grid", columns: 2, gap: 79, items: [
        { type: "Text", props: { id: "copy", text: "Keep this content", align: "left" } },
        { type: "Spacer", props: { id: "space", height: 240 } },
      ] } },
    ] } },
  ] };
  const result = contentPage(source);
  assert.deepEqual(result.root.props, {});
  assert.equal(result.content[0].props.padding, undefined);
  const grid = result.content[0].props.items[0];
  assert.equal(grid.props.gap, undefined);
  assert.equal(grid.props.columns, 2);
  assert.equal(grid.props.items[0].props.text, "Keep this content");
  assert.equal(grid.props.items[1].props.height, undefined);
  assert.equal(source.root.props.radius, 32, "does not mutate stored source");
  assert.deepEqual(parsePage(result), result);
});

test("all starter templates satisfy the existing published content contract", () => {
  for (const template of Object.values(contentTemplates)) {
    const page = contentPage({ root: { props: {} }, content: template.content });
    assert.deepEqual(parsePage(page), page);
    assert.ok(page.content.length >= 3);
  }
});

test("content-only normalization preserves URL validation", () => {
  assert.throws(() => contentPage({ root: { props: {} }, content: [
    { type: "Button", props: { id: "bad", label: "Unsafe", href: "javascript:alert(1)" } },
  ] }));
});
