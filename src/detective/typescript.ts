import { parse } from '@babel/parser';

type SyntaxNode = {
  type: string;
  start: number;
  [key: string]: unknown;
};

function isNode(value: unknown): value is SyntaxNode {
  return (
    typeof value === 'object' &&
    value !== null &&
    'type' in value &&
    typeof value.type === 'string' &&
    'start' in value &&
    typeof value.start === 'number'
  );
}

function extractDependencies(
  source: string,
  path: string,
  jsx: boolean,
): string[] | null {
  try {
    const ast = parse(source, {
      sourceType: 'module',
      plugins: [
        ['typescript', { dts: path.endsWith('.d.ts') }],
        ...(jsx ? (['jsx'] as const) : []),
        'decorators',
        'deferredImportEvaluation',
        'deprecatedImportAssert',
      ],
      errorRecovery: true,
      createImportExpressions: true,
      attachComment: false,
      allowUndeclaredExports: true,
      allowReturnOutsideFunction: true,
    });
    const dependencies: { start: number; path: string }[] = [];
    const parameterDecorators = new Set<number>();
    function visit(node: SyntaxNode) {
      if (
        (node.type === 'ClassMethod' || node.type === 'ClassPrivateMethod') &&
        Array.isArray(node.params)
      ) {
        for (const parameter of node.params) {
          if (!isNode(parameter)) continue;
          const bindings = [parameter];
          if (parameter.type === 'AssignmentPattern' && isNode(parameter.left))
            bindings.push(parameter.left);
          for (const binding of bindings) {
            if (Array.isArray(binding.decorators)) {
              for (const decorator of binding.decorators) {
                if (isNode(decorator)) parameterDecorators.add(decorator.start);
              }
            }
          }
        }
      }
      let dependency: unknown;
      switch (node.type) {
        case 'ImportDeclaration':
        case 'ExportNamedDeclaration':
        case 'ExportAllDeclaration':
        case 'ImportExpression':
          dependency = node.source;
          break;
        case 'TSExternalModuleReference':
          dependency = node.expression;
          break;
        case 'TSImportType':
          dependency = node.argument;
          break;
      }
      if (
        isNode(dependency) &&
        dependency.type === 'StringLiteral' &&
        typeof dependency.value === 'string' &&
        dependency.value
      ) {
        dependencies.push({ start: dependency.start, path: dependency.value });
      }
      for (const child of Object.values(node)) {
        if (isNode(child)) visit(child);
        else if (Array.isArray(child)) {
          for (const element of child) if (isNode(element)) visit(element);
        }
      }
    }
    if (isNode(ast)) visit(ast);
    // TypeScript permits class parameter decorators; Babel reports them as errors
    // with the modern decorator plugin. Keep rejecting decorators elsewhere.
    if (
      ast.errors?.some(
        (error) =>
          error.reasonCode !== 'UnsupportedParameterDecorator' ||
          !parameterDecorators.has(error.pos),
      )
    )
      return null;
    // AST property order can differ from source order (for example, in functions).
    return dependencies
      .sort((a, b) => a.start - b.start)
      .map((dep) => dep.path);
  } catch {
    return null;
  }
}

function detective(source: string, path = 'file.ts'): string[] | null {
  return extractDependencies(source, path, false);
}

detective.tsx = (source: string, path = 'file.tsx'): string[] | null => {
  return extractDependencies(source, path, true);
};

export default detective;
