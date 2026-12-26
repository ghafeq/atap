import assert from "node:assert/strict";
import { renderToStaticMarkup } from "react-dom/server";
import { test } from "vitest";
import { IconText } from "../icon/icon-text.tsx";
import { FactList } from "./fact-list.tsx";

test("each fact has its name before it, and only a strong one is larger", () => {
  const html = renderToStaticMarkup(<FactList facts={[{ id: "due", label: "Due", value: "May 1" }, { id: "amount", label: "Amount", value: "£65", strong: true }]} />);
  assert.match(html, /<dl class="fact-list" data-layout="rows"><div><dt class="font-body">Due<\/dt><dd class="font-body fw-medium">May 1<\/dd>/);
  assert.match(html, /<dd class="font-value">£65<\/dd>/);
});

test("the sign of an IconText is only a drawing", () => {
  const html = renderToStaticMarkup(<IconText icon="success" status="success" strong>Paid</IconText>);
  assert.match(html, /^<span class="icon-text status-colors" data-status="success" data-strong="true"><svg[^>]*aria-hidden="true"/);
  assert.match(html, /Paid<\/span>$/);
});
