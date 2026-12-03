import ts from 'typescript';
import type { Plugin } from 'vite';

const publicAsset = /^\/(?:projects\/|media\/|fonts\/|models\/|assets\/|archive-contax-|yuson-)/;

export function pagesPaths(root: string, base: string): Plugin {
  const projectRoot = root.replaceAll('\\', '/');
  return {
    name: 'portfolio-pages-paths',
    enforce: 'pre',
    transform(code, id) {
      if (!id.startsWith(projectRoot) || id.includes('/node_modules/') ||
          !/^(?:preview-entry\.tsx|(?:components|lib)\/.+\.tsx?)$/.test(id.slice(projectRoot.length))) return;
      const source = ts.createSourceFile(id, code, ts.ScriptTarget.Latest, true);
      const edits: { at: number; text: string }[] = [];
      let needsLinkHelper = false;

      function visit(node: ts.Node) {
        if (ts.isStringLiteral(node) || ts.isNoSubstitutionTemplateLiteral(node) || ts.isTemplateHead(node)) {
          if (publicAsset.test(node.text) && !ts.isLiteralTypeNode(node.parent) &&
              !ts.isTemplateLiteralTypeNode(node.parent)) {
            edits.push({ at: node.getStart(source) + 1, text: base });
          }
        }

        if (ts.isJsxAttribute(node) && node.name.getText(source) === 'href' &&
            node.parent.parent.tagName.getText(source) === 'a') {
          const value = node.initializer;
          if (value && ts.isStringLiteral(value) && value.text.startsWith('/') && !value.text.startsWith('//') &&
              !publicAsset.test(value.text)) {
            edits.push({ at: value.getStart(source) + 1, text: base });
          } else if (value && ts.isJsxExpression(value) && value.expression) {
            edits.push({ at: value.expression.getStart(source), text: '__pagesHref(' });
            edits.push({ at: value.expression.end, text: ')' });
            needsLinkHelper = true;
          }
        }
        ts.forEachChild(node, visit);
      }

      visit(source);
      if (!edits.length) return;
      let output = code;
      for (const { at, text } of edits.sort((a, b) => b.at - a.at)) {
        output = output.slice(0, at) + text + output.slice(at);
      }
      if (needsLinkHelper) output += "\nimport { withBasePath as __pagesHref } from '@/lib/base-path';\n";
      return output;
    },
  };
}
