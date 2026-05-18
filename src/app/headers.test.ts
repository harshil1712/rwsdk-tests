// Mock the external dependencies before importing the actual module
jest.mock('rwsdk/constants', () => ({
  IS_DEV: true, // Default to development mode for tests
}));

// Also need to mock the router module
jest.mock('rwsdk/router', () => ({
  RouteMiddleware: {},
}));

import { setCommonHeaders } from './headers';

// Also create a second test suite to test production behavior
describe('headers.ts - DEV MODE (IS_DEV = true)', () => {
  let mockHeaders: Map<string, string>;
  let mockNonce: string;

  beforeEach(() => {
    mockHeaders = new Map();
    mockNonce = 'test-nonce-123';
  });

  it('should set common security headers except HSTS in development mode', () => {
    const middleware = setCommonHeaders();
    middleware({ headers: mockHeaders, rw: { nonce: mockNonce } } as any);

    // These headers should always be set
    expect(mockHeaders.get('X-Content-Type-Options')).toBe('nosniff');
    expect(mockHeaders.get('Referrer-Policy')).toBe('no-referrer');
    expect(mockHeaders.get('Permissions-Policy')).toBe('geolocation=(), microphone=(), camera=()');

    // Check that Content-Security-Policy contains the nonce
    const cspValue = mockHeaders.get('Content-Security-Policy');
    expect(cspValue).toContain(`'nonce-${mockNonce}'`);
    expect(cspValue).toContain('https://challenges.cloudflare.com');

    // In development mode, Strict-Transport-Security should NOT be set
    expect(mockHeaders.get('Strict-Transport-Security')).toBeUndefined();
  });

  it('should set specific Content-Security-Policy directives in development', () => {
    const middleware = setCommonHeaders();
    middleware({ headers: mockHeaders, rw: { nonce: mockNonce } } as any);

    const cspValue = mockHeaders.get('Content-Security-Policy');
    expect(cspValue).toContain("default-src 'self'");
    expect(cspValue).toContain(`script-src 'self' 'nonce-${mockNonce}' https://challenges.cloudflare.com`);
    expect(cspValue).toContain("style-src 'self' 'unsafe-inline'");
    expect(cspValue).toContain("frame-src https://challenges.cloudflare.com");
    expect(cspValue).toContain("object-src 'none'");
  });

  it('should handle different nonce values properly in development', () => {
    const differentNonce = 'different-test-nonce-456';
    const middleware = setCommonHeaders();
    middleware({ headers: mockHeaders, rw: { nonce: differentNonce } } as any);

    const cspValue = mockHeaders.get('Content-Security-Policy');
    expect(cspValue).toContain(`'nonce-${differentNonce}'`);
    expect(cspValue).not.toContain(`'nonce-${mockNonce}'`);
  });
});

// Create a second test suite to test production behavior by mocking differently
describe('headers.ts - PROD MODE (IS_DEV = false)', () => {
  // Temporarily unmock the module to re-mock with different behavior
  let originalSetCommonHeaders: typeof import('./headers').setCommonHeaders;

  beforeAll(() => {
    // Clear the module cache to allow for different mock
    jest.resetModules();

    // Re-mock with production settings
    jest.mock('rwsdk/constants', () => ({
      IS_DEV: false, // Production mode
    }));

    // Import again after re-mocking
    const headerModule = require('./headers');
    originalSetCommonHeaders = headerModule.setCommonHeaders;
  });

  it('should set HSTS header in production mode', () => {
    const mockHeaders = new Map();
    const mockNonce = 'test-nonce-123';

    const middleware = originalSetCommonHeaders();
    middleware({ headers: mockHeaders, rw: { nonce: mockNonce } } as any);

    // In production mode, Strict-Transport-Security SHOULD be set
    expect(mockHeaders.get('Strict-Transport-Security')).toBe('max-age=63072000; includeSubDomains; preload');

    // And all other common headers should still be set
    expect(mockHeaders.get('X-Content-Type-Options')).toBe('nosniff');
    expect(mockHeaders.get('Referrer-Policy')).toBe('no-referrer');
    expect(mockHeaders.get('Permissions-Policy')).toBe('geolocation=(), microphone=(), camera=()');

    // Check that Content-Security-Policy contains the nonce
    const cspValue = mockHeaders.get('Content-Security-Policy');
    expect(cspValue).toContain(`'nonce-${mockNonce}'`);
    expect(cspValue).toContain('https://challenges.cloudflare.com');
  });
});