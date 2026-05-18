import React from 'react';
import { renderToString } from 'react-dom/server';
import '@testing-library/jest-dom';

// Mock the CSS import with a URL query parameter since Node.js can't resolve Vite-style CSS imports
jest.mock('./styles.css?url', () => ({
  default: '/mocked-style-path.css'
}));

// Import after the mock
const { Document } = require('./Document');

describe('Document', () => {
  it('renders children correctly', () => {
    const testContent = 'Test Child Content';

    // Since Document renders a full HTML structure, use server-side rendering for tests
    const html = renderToString(
      <Document>
        <div>{testContent}</div>
      </Document>
    );

    // Check that the rendered HTML contains our expected elements
    expect(html).toContain('<div id="root">');
    expect(html).toContain(testContent);
  });

  it('renders without crashing with empty children', () => {
    const html = renderToString(<Document>{null}</Document>);

    expect(html).toContain('<div id="root">');
  });

  it('renders with expected structure when using dangerouslyGetInnerHTML', () => {
    const testContent = 'Test Content';

    const html = renderToString(
      <Document>
        <div id="test-child">{testContent}</div>
      </Document>
    );

    // Check that the root div and child content is in the HTML
    expect(html).toContain('<div id="root">');
    expect(html).toContain('<div id="test-child">');
    expect(html).toContain(testContent);
  });

  it('preserves the lang attribute on the html element', () => {
    const html = renderToString(
      <Document>
        <div>Test content</div>
      </Document>
    );

    // Check that the lang attribute is applied to the html element
    expect(html).toContain('<html lang="en">');
  });

  it('includes expected content in the body', () => {
    const testContent = 'Expected Body Content';

    const html = renderToString(
      <Document>
        <div>{testContent}</div>
      </Document>
    );

    // Check that the body content is included in the HTML
    expect(html).toContain(testContent);
    expect(html).toContain('<div id="root">');
  });
});