// Provide polyfills for global objects that might be needed
if (typeof global.TextDecoder === 'undefined') {
  global.TextDecoder = require('util').TextDecoder;
}
if (typeof global.TextEncoder === 'undefined') {
  global.TextEncoder = require('util').TextEncoder;
}
if (typeof global.Headers === 'undefined') {
  global.Headers = class Headers {
    constructor(init) {
      this.map = new Map();
      if (Array.isArray(init)) {
        init.forEach(([key, value]) => this.map.set(key.toLowerCase(), value));
      } else if (init) {
        Object.entries(init).forEach(([key, value]) => this.map.set(key.toLowerCase(), value));
      }
    }

    append(name, value) {
      name = name.toLowerCase();
      if (this.map.has(name)) {
        this.map.set(name, this.map.get(name) + ', ' + value);
      } else {
        this.map.set(name, value);
      }
    }

    set(name, value) {
      this.map.set(name.toLowerCase(), value);
    }

    get(name) {
      return this.map.get(name.toLowerCase()) || null;
    }

    has(name) {
      return this.map.has(name.toLowerCase());
    }

    delete(name) {
      return this.map.delete(name.toLowerCase());
    }

    forEach(callbackfn, thisArg) {
      this.map.forEach(callbackfn, thisArg);
    }

    entries() {
      return this.map.entries();
    }

    keys() {
      return this.map.keys();
    }

    values() {
      return this.map.values();
    }

    [Symbol.iterator]() {
      return this.map[Symbol.iterator]();
    }
  };
}
if (typeof global.Request === 'undefined') {
  global.Request = class Request {
    constructor(input, init) {
      if (typeof input === 'string') {
        this.url = input;
      } else {
        this.url = input.url;
      }
    }
    url;
  };
}
if (typeof global.Response === 'undefined') {
  global.Response = class Response {
    constructor(body, init) {
      this.body = body;
      this.status = init?.status || 200;
      this.statusText = init?.statusText || 'OK';
      this.headers = init?.headers || new Headers();
    }
    body;
    status;
    statusText;
    headers;
    static redirect(url, status) {
      return new Response(null, { status: status || 302, headers: new Headers({ Location: url }) });
    }
  };
}

// Mock dependencies before importing userRoutes
jest.mock('rwsdk/router', () => {
  const mockRoute = jest.fn((path, handler) => ({ path, handler }));
  return {
    route: mockRoute,
  };
});

jest.mock('@/session/store', () => {
  const mockRemoveSession = jest.fn();
  return {
    __esModule: true,
    sessions: {
      remove: mockRemoveSession,
    },
  };
});

jest.mock('./Login', () => ({
  Login: 'LoginComponentMock',
}));

// Import after mocks are set up
import { userRoutes } from './routes';
import { sessions } from '@/session/store';

describe('user/routes.ts', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('userRoutes', () => {
    it('should be an array with 2 routes', () => {
      expect(userRoutes).toBeInstanceOf(Array);
      expect(userRoutes).toHaveLength(2);
    });

    it('should have the login route at index 0', () => {
      const loginRoute = userRoutes[0];

      expect(loginRoute.path).toBe('/login');
      expect(Array.isArray(loginRoute.handler)).toBeTruthy();
      expect(loginRoute.handler.length).toBeGreaterThan(0);
    });

    it('should have the logout route at index 1', () => {
      const logoutRoute = userRoutes[1];

      expect(logoutRoute.path).toBe('/logout');
      expect(typeof logoutRoute.handler).toBe('function');
    });

    it('should create routes correctly', () => {
      expect(userRoutes).toHaveLength(2);
      expect(userRoutes[0].path).toBe('/login');
      expect(userRoutes[1].path).toBe('/logout');
      expect(Array.isArray(userRoutes[0].handler)).toBeTruthy();
      expect(typeof userRoutes[1].handler).toBe('function');
    });
  });

  describe('logout route handler', () => {
    let mockRequest;
    let mockHeaders;

    beforeEach(() => {
      mockHeaders = new Headers();
      mockRequest = new Request('http://example.com/logout');
      sessions.remove.mockResolvedValue(undefined);
    });

    it('should handle logout request correctly', async () => {
      const logoutHandler = userRoutes[1].handler;

      const response = await logoutHandler({ request: mockRequest });

      expect(response).toBeInstanceOf(Response);
      expect(response.status).toBe(302);
      expect(response.headers.get('Location')).toBe('/');
    });

    it('should call sessions.remove with request and headers', async () => {
      const logoutHandler = userRoutes[1].handler;

      await logoutHandler({ request: mockRequest });

      expect(sessions.remove).toHaveBeenCalledWith(mockRequest, expect.any(Headers));
    });

    it('should redirect to home page after logout', async () => {
      const logoutHandler = userRoutes[1].handler;

      const response = await logoutHandler({ request: mockRequest });

      expect(response.headers.get('Location')).toBe('/');
    });
  });

  describe('login route handler', () => {
    it('should have Login component in the handler array', () => {
      const loginRoute = userRoutes[0];

      expect(Array.isArray(loginRoute.handler)).toBeTruthy();
      expect(loginRoute.handler.length).toBeGreaterThan(0);
    });
  });
});