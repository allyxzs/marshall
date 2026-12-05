/* KaTeX ships no type declarations and @types/katex is not a dependency of this project. */
declare module 'katex' {
  interface KatexOptions {
    displayMode?: boolean;
    throwOnError?: boolean;
    strict?: boolean | string;
    output?: 'html' | 'mathml' | 'htmlAndMathml';
  }
  const katex: { renderToString(expression: string, options?: KatexOptions): string };
  export default katex;
}
