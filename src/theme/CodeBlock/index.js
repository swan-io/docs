import React from 'react';
import CodeBlock from '@theme-original/CodeBlock';
import FlowMap from '@site/src/components/FlowMap';

// Route ```flowmap fenced blocks to the FlowMap module (like ```mermaid → Mermaid).
// Everything else falls through to the original CodeBlock.
function languageOf(props) {
  if (props.language) return props.language;
  const match = /language-([\w-]+)/.exec(props.className || '');
  return match ? match[1] : undefined;
}

// A GraphQL block that opens with an operation says which one on its
// container (op-query, op-mutation, op-subscription), so the stylesheet can
// draw the keyword as a chip in the operation's colour (custom.css). The code
// theme's own markup cannot tell a query with no name from a mutation.
const OPERATION = /^\s*(query|mutation|subscription)\b/;
function withOperation(props) {
  if (typeof props.children !== 'string') return props;
  const match = OPERATION.exec(props.children);
  if (!match) return props;
  return { ...props, className: `${props.className || ''} op-${match[1]}`.trim() };
}

export default function CodeBlockWrapper(props) {
  const language = languageOf(props);
  if (language === 'flowmap') {
    const spec = typeof props.children === 'string' ? props.children : '';
    return <FlowMap spec={spec} />;
  }
  if (language === 'graphql') return <CodeBlock {...withOperation(props)} />;
  return <CodeBlock {...props} />;
}
