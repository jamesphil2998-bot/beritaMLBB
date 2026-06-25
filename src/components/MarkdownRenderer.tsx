'use client';

import Markdown from 'markdown-to-jsx';

interface MarkdownRendererProps {
  content: string;
}

export default function MarkdownRenderer({ content }: MarkdownRendererProps) {
  return (
    <Markdown
      options={{
        overrides: {
          h2: {
            component: ({ children }) => (
              <h2 className="text-xl md:text-2xl font-black text-white uppercase tracking-wider mt-8 mb-4 border-l-4 border-neon-cyan pl-3.5">
                {children}
              </h2>
            ),
          },
          h3: {
            component: ({ children }) => (
              <h3 className="text-lg md:text-xl font-bold text-mythic-gold uppercase mt-6 mb-3">
                {children}
              </h3>
            ),
          },
          p: {
            component: ({ children }) => (
              <p className="mb-4 text-silver/95 leading-relaxed">
                {children}
              </p>
            ),
          },
          ul: {
            component: ({ children }) => (
              <ul className="list-disc pl-5 mb-5 space-y-2 text-silver/85">
                {children}
              </ul>
            ),
          },
          ol: {
            component: ({ children }) => (
              <ol className="list-decimal pl-5 mb-5 space-y-2 text-silver/85">
                {children}
              </ol>
            ),
          },
          li: {
            component: ({ children }) => (
              <li className="leading-relaxed">
                {children}
              </li>
            ),
          },
          strong: {
            component: ({ children }) => (
              <strong className="font-extrabold text-white text-glow-cyan/10">
                {children}
              </strong>
            ),
          },
          hr: {
            component: () => (
              <hr className="border-metallic/40 my-8" />
            ),
          },
          code: {
            component: ({ children }) => (
              <code className="bg-metallic/50 text-neon-cyan px-1.5 py-0.5 rounded font-mono text-xs border border-metallic/85">
                {children}
              </code>
            ),
          },
        },
      }}
    >
      {content}
    </Markdown>
  );
}
