// Reads the public API of Flybyte UI's own components straight from the TypeScript source, so the docs, the CLI and
// the MCP server never describe props that don't exist. For each exported name it returns:
//   kind        component (PascalCase function), hook (useX), function, or type
//   description the /** doc comment */ above the export
//   props       for components: every prop with type, required, default (from the destructuring) and its doc comment
//   params      for hooks and functions: the parameters as written
// Only what is written in the file is used; nothing is guessed.
import { parse } from '@babel/parser';

const doc = (node) => {
  const c = (node.leadingComments || []).filter((x) => x.type === 'CommentBlock' && x.value.startsWith('*')).pop();
  return c ? c.value.replace(/^\*/, '').split('\n').map((l) => l.replace(/^\s*\* ?/, '')).join(' ').replace(/\s+/g, ' ').trim() : '';
};

export function extractApi(code, wanted) {
  const ast = parse(code, { sourceType: 'module', plugins: ['typescript', 'jsx'], attachComment: true });
  const text = (n) => code.slice(n.start, n.end).replace(/\s+/g, ' ').trim();
  const types = new Map(); // local type aliases and interfaces: name → members node
  const exportsByName = new Map();
  for (const st of ast.program.body) {
    const decl = st.type === 'ExportNamedDeclaration' ? st.declaration : st;
    if (!decl) continue;
    if (decl.type === 'TSTypeAliasDeclaration') types.set(decl.id.name, { node: decl.typeAnnotation, doc: doc(st) });
    if (decl.type === 'TSInterfaceDeclaration') types.set(decl.id.name, { node: decl.body, doc: doc(st) });
    if (st.type === 'ExportNamedDeclaration') {
      if (decl.type === 'FunctionDeclaration') exportsByName.set(decl.id.name, { fn: decl, doc: doc(st) });
      if (decl.type === 'TSTypeAliasDeclaration' || decl.type === 'TSInterfaceDeclaration') exportsByName.set(decl.id.name, { type: decl, doc: doc(st) });
    }
  }
  const members = (t) => {
    if (!t) return [];
    if (t.type === 'TSTypeLiteral') return t.members;
    if (t.type === 'TSInterfaceBody') return t.body;
    if (t.type === 'TSTypeReference' && t.typeName.type === 'Identifier' && types.has(t.typeName.name)) return members(types.get(t.typeName.name).node);
    if (t.type === 'TSIntersectionType') return t.types.flatMap(members);
    // Pick<T, 'a' | 'b'> and Omit<T, 'a'>
    const args = t.typeArguments?.params ?? t.typeParameters?.params;
    if (t.type === 'TSTypeReference' && ['Pick', 'Omit'].includes(t.typeName.name) && args?.length === 2) {
      const keys = new Set((args[1].type === 'TSUnionType' ? args[1].types : [args[1]]).map((k) => k.literal?.value).filter(Boolean));
      const keep = (m) => (t.typeName.name === 'Pick' ? keys.has(m.key?.name) : !keys.has(m.key?.name));
      return members(args[0]).filter(keep);
    }
    return [];
  };
  const propsOf = (fn) => {
    const p = fn.params[0];
    if (!p) return [];
    const ann = p.typeAnnotation?.typeAnnotation;
    const defaults = new Map();
    if (p.type === 'ObjectPattern') for (const prop of p.properties) if (prop.type === 'ObjectProperty' && prop.value.type === 'AssignmentPattern') defaults.set(prop.key.name, text(prop.value.right));
    const unresolved = ann && !members(ann).length ? text(ann) : null;
    const list = members(ann).filter((m) => m.type === 'TSPropertySignature' && m.key).map((m) => ({
      name: m.key.name ?? m.key.value,
      type: m.typeAnnotation ? text(m.typeAnnotation.typeAnnotation) : 'unknown',
      required: !m.optional,
      default: defaults.get(m.key.name ?? m.key.value),
      description: doc(m),
    }));
    return unresolved ? [{ name: '(props)', type: unresolved, required: true, description: 'See the type in the source.' }] : list;
  };
  const out = [];
  for (const name of wanted) {
    const e = exportsByName.get(name);
    if (!e) { out.push({ name, kind: 'missing' }); continue; }
    if (e.type) { out.push({ name, kind: 'type', description: e.doc, definition: text(e.type) }); continue; }
    const kind = /^use[A-Z]/.test(name) ? 'hook' : /^[A-Z]/.test(name) ? 'component' : 'function';
    const entry = { name, kind, description: e.doc };
    if (kind === 'component' || (kind === 'function' && e.fn.params[0]?.type === 'ObjectPattern')) entry.props = propsOf(e.fn);
    else entry.params = e.fn.params.map((p) => text(p));
    if (e.fn.returnType) entry.returns = text(e.fn.returnType.typeAnnotation);
    out.push(entry);
  }
  return out;
}
