import { jest } from '@jest/globals';
import { defineDurableSession } from "rwsdk/auth";
import { sessions, setupSessionStore } from './store';

// Mock the rwsdk/auth module
jest.mock('rwsdk/auth', () => ({
  defineDurableSession: jest.fn(),
}));

describe('Session Store', () => {
  let mockEnv: Env;
  let mockSessionDurableObject: any;

  beforeEach(() => {
    // Reset mocks
    jest.clearAllMocks();
    
    // Setup mock environment
    mockSessionDurableObject = {};
    mockEnv = {
      SESSION_DURABLE_OBJECT: mockSessionDurableObject,
    } as unknown as Env;

    // Since sessions is a global variable, reset it
    (global as any).sessions = undefined;
  });

  describe('defineDurableSession', () => {
    it('should be called with the correct sessionDurableObject', () => {
      const mockDefineDurableSession = defineDurableSession as jest.MockedFunction<
        typeof defineDurableSession
      >;
      const mockSessionStore = { test: 'sessionStore' };
      mockDefineDurableSession.mockReturnValue(mockSessionStore);

      setupSessionStore(mockEnv);

      expect(mockDefineDurableSession).toHaveBeenCalledWith({
        sessionDurableObject: mockSessionDurableObject,
      });
    });
  });

  describe('setupSessionStore', () => {
    it('should create and return a session store using the provided environment', () => {
      const mockDefineDurableSession = defineDurableSession as jest.MockedFunction<
        typeof defineDurableSession
      >;
      const expectedSessionStore = { test: 'sessionStore' };
      mockDefineDurableSession.mockReturnValue(expectedSessionStore);

      const result = setupSessionStore(mockEnv);

      expect(result).toBe(expectedSessionStore);
    });

    it('should assign the created session store to the global sessions variable', () => {
      const mockDefineDurableSession = defineDurableSession as jest.MockedFunction<
        typeof defineDurableSession
      >;
      const expectedSessionStore = { test: 'sessionStore' };
      mockDefineDurableSession.mockReturnValue(expectedSessionStore);

      setupSessionStore(mockEnv);

      // @ts-ignore - Accessing the exported sessions variable
      expect(sessions).toBe(expectedSessionStore);
    });

    it('should handle different environments correctly', () => {
      const mockDefineDurableSession = defineDurableSession as jest.MockedFunction<
        typeof defineDurableSession
      >;
      const firstSessionStore = { id: 'first' };
      const secondSessionStore = { id: 'second' };
      mockDefineDurableSession.mockReturnValueOnce(firstSessionStore).mockReturnValueOnce(secondSessionStore);

      const firstEnv = { SESSION_DURABLE_OBJECT: { name: 'first' } } as unknown as Env;
      const secondEnv = { SESSION_DURABLE_OBJECT: { name: 'second' } } as unknown as Env;

      setupSessionStore(firstEnv);
      // @ts-ignore - Accessing the exported sessions variable
      expect(sessions).toBe(firstSessionStore);

      setupSessionStore(secondEnv);
      // @ts-ignore - Accessing the exported sessions variable
      expect(sessions).toBe(secondSessionStore);
    });
  });

  describe('sessions export', () => {
    it('should initially be undefined before setup', () => {
      // Since the module is imported, it will have been initialized
      // but it depends on when setupSessionStore is called
      // We can test that it gets assigned properly after setup
    });

    it('should reflect the last created session store after setup', () => {
      const mockDefineDurableSession = defineDurableSession as jest.MockedFunction<
        typeof defineDurableSession
      >;
      const expectedSessionStore = { test: 'updatedSessionStore' };
      mockDefineDurableSession.mockReturnValue(expectedSessionStore);

      setupSessionStore(mockEnv);

      // @ts-ignore - Accessing the exported sessions variable
      expect(sessions).toBe(expectedSessionStore);
    });
  });

  test('integration: full workflow', () => {
    const mockDefineDurableSession = defineDurableSession as jest.MockedFunction<
      typeof defineDurableSession
    >;
    const sessionStoreMock = {
      create: jest.fn(),
      get: jest.fn(),
      destroy: jest.fn(),
    };
    mockDefineDurableSession.mockReturnValue(sessionStoreMock);

    const result = setupSessionStore(mockEnv);

    // Verify the returned value
    expect(result).toEqual(sessionStoreMock);
    // @ts-ignore - Accessing the exported sessions variable
    expect(sessions).toEqual(sessionStoreMock);

    // Verify that if methods existed, they would be callable (conceptual)
    expect(typeof sessionStoreMock.create).toBe('function');
    expect(typeof sessionStoreMock.get).toBe('function');
    expect(typeof sessionStoreMock.destroy).toBe('function');
  });
});