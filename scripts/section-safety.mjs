// What a section's code may do. Sections come from contributors and run on the site and in people's projects, so this
// lists what is allowed instead of chasing what isn't: any browser feature that isn't here fails validation.
// It reads the parsed code, so renaming, spacing or splitting a name across lines makes no difference.
// The site has a second line of defence: previews are served sandboxed, with no network access (public/_headers).
import tseslint from "typescript-eslint";

const words = (s) => new Set(s.trim().split(/\s+/));

/** Names a section may use without declaring them. Adding one is a maintainer decision: could it send or store data? */
const GLOBALS = words(`
  Array BigInt Boolean Date Error Infinity Intl JSON Map Math NaN Number Object Promise RangeError RegExp Set String Symbol
  TypeError WeakMap WeakSet undefined isFinite isNaN parseFloat parseInt structuredClone queueMicrotask
  decodeURIComponent encodeURI encodeURIComponent URLSearchParams
  Float32Array Float64Array Int8Array Int16Array Int32Array Uint8Array Uint8ClampedArray Uint16Array Uint32Array
  window document navigator performance getComputedStyle matchMedia requestAnimationFrame cancelAnimationFrame
  setTimeout clearTimeout setInterval clearInterval requestIdleCallback cancelIdleCallback
  IntersectionObserver MutationObserver ResizeObserver FormData DOMRect Path2D CSS
  Element HTMLElement HTMLInputElement HTMLButtonElement SVGElement Node Event CustomEvent KeyboardEvent PointerEvent
`);
/** `window` and friends can reach everything, so only these properties of them, written out in full. */
const MEMBERS = {
  window: words(`matchMedia devicePixelRatio addEventListener removeEventListener scrollTo scrollBy scrollX scrollY innerWidth
    innerHeight requestAnimationFrame cancelAnimationFrame setTimeout clearTimeout setInterval clearInterval getComputedStyle
    location`),
  document: words(`createElement createElementNS documentElement body hidden visibilityState activeElement getElementById
    querySelector querySelectorAll addEventListener removeEventListener`),
  navigator: words("clipboard language languages maxTouchPoints"),
  Object: words("assign entries freeze fromEntries hasOwn is keys values"),
};
/** Properties that lead out of the section or turn text into code, on any object. */
const PROPERTIES = words(`
  constructor __proto__ defaultView ownerDocument contentWindow contentDocument parentWindow
  innerHTML outerHTML insertAdjacentHTML dangerouslySetInnerHTML setHTMLUnsafe createContextualFragment srcdoc srcDoc
  fetch sendBeacon XMLHttpRequest WebSocket EventSource RTCPeerConnection importScripts eval
  cookie localStorage sessionStorage indexedDB serviceWorker
`);
const TAGS = words("script iframe frame object embed link base meta video audio");
/** Setting these on an element loads or opens an address. */
const ADDRESSES = words("src srcset href action formAction location");
const TIMERS = words("setTimeout setInterval");
const IMAGE_HOST = "images.unsplash.com";

const isText = (n) =>
  (n?.type === "Literal" && typeof n.value === "string") || n?.type === "TemplateLiteral" || n?.type === "BinaryExpression";
const keyName = (key, computed) => {
  if (!computed && (key?.type === "Identifier" || key?.type === "PrivateIdentifier")) return key.name;
  if (key?.type === "Literal") return String(key.value);
  if (key?.type === "TemplateLiteral" && !key.expressions.length) return key.quasis[0].value.cooked;
  return null;
};
/** Is this expression being written to: `x = …`, `x++`, `[x] = …`, `({ a: x } = …)`, `for (x of …)`? */
function isWritten(node) {
  const p = node.parent;
  if (/^TS(As|NonNull|Satisfies|TypeAssertion)/.test(p.type)) return isWritten(p);
  return (
    (["AssignmentExpression", "AssignmentPattern", "ForOfStatement", "ForInStatement"].includes(p.type) && p.left === node) ||
    ["UpdateExpression", "ArrayPattern", "RestElement"].includes(p.type) ||
    (p.type === "UnaryExpression" && p.operator === "delete") ||
    (p.type === "Property" && p.value === node && p.parent.type === "ObjectPattern")
  );
}

/** Everything in a section's code that isn't allowed, as readable messages. `packages`: what it may import. */
export function safetyProblems(code, packages) {
  let parsed;
  try {
    parsed = tseslint.parser.parseForESLint(code, { ecmaFeatures: { jsx: true }, sourceType: "module", range: true, loc: true, lib: [] });
  } catch (e) {
    return [`the code doesn't parse: ${e.message}`];
  }
  const { ast, scopeManager } = parsed;
  const problems = new Map();
  const report = (node, message) => problems.has(message) || problems.set(message, `${message} (line ${node.loc.start.line})`);

  const checkText = (node, text) => {
    // Browsers ignore spaces and control characters inside the scheme.
    // eslint-disable-next-line no-control-regex
    if (/^(?:(?:java|vb)script:|data:text\/html)/i.test(text.replace(/[\u0000-\u0020]/g, "")))
      report(node, "javascript: and data:text/html addresses are not allowed");
    if (/^(script|iframe)$/i.test(text.trim())) report(node, `creating <${text.trim().toLowerCase()}> elements is not allowed`);
    for (const m of text.matchAll(/url\(\s*["']?(?:https?:)?\/\/([^/"')\s]+)/gi))
      if (m[1].toLowerCase() !== IMAGE_HOST) report(node, `images must come from ${IMAGE_HOST} (found ${m[1]})`);
    if (/@import\b/i.test(text)) report(node, "@import is not allowed in styles");
  };

  const checkGlobal = (id) => {
    const { name, parent } = id;
    if (!GLOBALS.has(name)) return report(id, `"${name}" is not something sections may use (see scripts/section-safety.mjs)`);
    const allowed = MEMBERS[name];
    if (!allowed || (parent.type === "UnaryExpression" && parent.operator === "typeof")) return;
    if (parent.type !== "MemberExpression" || parent.object !== id || parent.computed)
      return report(id, `"${name}" may only be used as ${name}.<property>, written out in full`);
    if (!allowed.has(parent.property.name)) return report(id, `${name}.${parent.property.name} is not allowed`);
    if (name === "window" && parent.property.name === "location") {
      const use = parent.parent;
      const readsAddress = use.type === "MemberExpression" && use.object === parent && !use.computed && use.property.name === "href";
      if (!readsAddress || isWritten(use)) report(id, "window.location may only be read, as window.location.href");
    }
  };

  const visit = {
    ImportExpression: (n) => report(n, "dynamic import() is not allowed"),
    MetaProperty: (n) => report(n, "import.meta is not allowed"),
    ImportDeclaration: (n) => checkSource(n),
    ExportNamedDeclaration: (n) => n.source && checkSource(n),
    ExportAllDeclaration: (n) => checkSource(n),
    MemberExpression(n) {
      const name = keyName(n.property, n.computed);
      if (PROPERTIES.has(name)) report(n, `.${name} is not allowed`);
      if (ADDRESSES.has(name) && isWritten(n)) report(n, `setting .${name} from code is not allowed`);
      if (
        keyName(n.object?.property, n.object?.computed) === "location" &&
        (isWritten(n) || ["assign", "replace", "reload"].includes(name))
      )
        report(n, "changing the page's address is not allowed");
    },
    Property(n) {
      const name = keyName(n.key, n.computed);
      if (PROPERTIES.has(name)) report(n, `"${name}" is not allowed as a property`);
    },
    CallExpression(n) {
      const callee = n.callee.type === "MemberExpression" ? keyName(n.callee.property, n.callee.computed) : n.callee.name;
      const [first] = n.arguments;
      if (TIMERS.has(callee) && isText(first)) report(n, `${callee} needs a function, not text`);
      if (/^createElement(NS)?$/.test(callee ?? "")) {
        const tag = callee === "createElementNS" ? n.arguments[1] : first;
        const name = keyName(tag, true);
        if (name !== null && TAGS.has(name.toLowerCase())) report(n, `creating <${name}> elements is not allowed`);
        if (name === null && n.callee.object?.name === "document") report(n, "document.createElement needs the tag name written out");
      }
      if (/^setAttribute(NS)?$/.test(callee ?? "")) {
        const name = keyName(callee === "setAttributeNS" ? n.arguments[1] : first, true);
        if (name === null || /^on|^srcdoc$/i.test(name) || ADDRESSES.has(name))
          report(n, "setAttribute needs a plain attribute name, not an address or an event handler");
      }
    },
    JSXOpeningElement(n) {
      const tag = n.name.type === "JSXMemberExpression" ? n.name.property.name : n.name.name;
      if (TAGS.has(tag)) report(n, `<${tag}> is not allowed`);
    },
    JSXAttribute(n) {
      const name = n.name.name;
      if (PROPERTIES.has(name)) report(n, `${name} is not allowed`);
      if (name === "ping") report(n, "ping is not allowed on links");
      const value = n.value?.type === "JSXExpressionContainer" ? n.value.expression : n.value;
      if (/^(action|formAction)$/.test(name) && isText(value)) report(n, `${name} can't be an address; handle the form with onSubmit`);
    },
    Literal: (n) => typeof n.value === "string" && checkText(n, n.value),
    TemplateElement: (n) => checkText(n, n.value.cooked ?? n.value.raw),
  };
  function checkSource(n) {
    const from = n.source.value;
    if (from !== "react" && !packages.some((p) => from === p || from.startsWith(`${p}/`))) report(n, `importing "${from}" is not allowed`);
  }

  // Parents first: the checks below look at how each name is used.
  const walk = (node, parent) => {
    node.parent = parent;
    for (const [key, value] of Object.entries(node)) {
      if (key === "parent" || key === "loc" || key === "range") continue;
      for (const child of Array.isArray(value) ? value : [value]) if (child && typeof child.type === "string") walk(child, node);
    }
  };
  walk(ast, null);
  const check = (node) => {
    visit[node.type]?.(node);
    for (const [key, value] of Object.entries(node)) {
      if (key === "parent" || key === "loc" || key === "range") continue;
      for (const child of Array.isArray(value) ? value : [value]) if (child && typeof child.type === "string") check(child);
    }
  };
  check(ast);
  for (const ref of scopeManager.globalScope.through) if (ref.isValueReference) checkGlobal(ref.identifier);
  return [...problems.values()];
}
