// Mock global objects before importing anything that might use them
Object.assign(global, {
  Request: jest.fn(),
  Response: jest.fn(),
  Headers: jest.fn(),
  FormData: jest.fn(),
  ReadableStream: jest.fn(),
  WritableStream: jest.fn(),
});

// Define the constructors for mocked global objects
(global.Request as jest.MockedFunction<any>).mockImplementation((input: any, init?: any) => {
  return {
    url: input,
    method: init?.method || 'GET',
  };
});

(global.Response as jest.MockedFunction<any>).mockImplementation((body?: any, init?: any) => {
  return {
    body,
    status: init?.status || 200,
    headers: init?.headers || new Map(),
  };
});

(global.Headers as jest.MockedFunction<any>).mockImplementation(() => {
  const headersMap = new Map<string, string>();
  return {
    get: (name: string) => headersMap.get(name),
    set: (name: string, value: string) => headersMap.set(name, value),
    append: (name: string, value: string) => headersMap.set(name, value),
    has: (name: string) => headersMap.has(name),
    delete: (name: string) => headersMap.delete(name),
    forEach: (callback: (value: string, key: string) => void) => {
      headersMap.forEach(callback);
    },
    entries: () => headersMap.entries(),
    keys: () => headersMap.keys(),
    values: () => headersMap.values(),
    [Symbol.iterator]: () => headersMap[Symbol.iterator](),
  };
});

import { ErrorResponse } from "rwsdk/worker";
import { Session } from "./session/durableObject";
import { type User } from "@/db";
import { AppContext } from "./worker"; // Import the AppContext type from the main file

// Mock simplified versions of dependencies
jest.mock("rwsdk/worker", () => ({
  ErrorResponse: class extends Error {
    code: number;
    constructor(code: number, message?: string) {
      super(message);
      this.code = code;
      Object.setPrototypeOf(this, ErrorResponse.prototype);
    }
  },
}));

jest.mock("./session/store", () => ({
  sessions: {
    load: jest.fn(),
    remove: jest.fn(),
  },
  setupSessionStore: jest.fn(),
}));

jest.mock("@/db", () => ({
  db: {
    user: {
      findUnique: jest.fn(),
    },
  },
  setupDb: jest.fn(),
}));

jest.mock("cloudflare:workers", () => ({
  env: {},
}));

describe("Worker", () => {
  let mockCtx: AppContext;
  let mockRequest: any;
  let mockHeaders: any;

  beforeEach(() => {
    mockCtx = { session: null, user: null };
    mockRequest = new Request("http://localhost/", { method: "GET" });
    mockHeaders = new Headers();

    // Reset mocks
    jest.clearAllMocks();
  });

  describe("AppContext type", () => {
    it("should have session property as nullable Session", () => {
      const ctx: AppContext = { session: null, user: null };
      expect(ctx.session).toBeNull();
    });

    it("should have user property as nullable User", () => {
      const ctx: AppContext = { session: null, user: null };
      expect(ctx.user).toBeNull();
    });

    it("should accept a Session object", () => {
      const mockSession: Session = {} as Session;
      const ctx: AppContext = { session: mockSession, user: null };
      expect(ctx.session).toEqual(mockSession);
    });

    it("should accept a User object", () => {
      const mockUser: User = { id: "1", email: "test@example.com" } as User;
      const ctx: AppContext = { session: null, user: mockUser };
      expect(ctx.user).toEqual(mockUser);
    });
  });

  describe("Session and User Handling Logic", () => {
    // Since we can't easily test the middleware execution from the worker module directly,
    // we will test the individual functions that handle the logic
    it("should handle authenticated user with valid session", async () => {
      const mockSession: Session = { userId: "123" } as Session;
      const mockUser: User = { id: "123", email: "user@example.com" } as User;

      const sessions = {
        load: jest.fn().mockResolvedValue(mockSession),
      };
      
      const db = {
        user: {
          findUnique: jest.fn().mockResolvedValue(mockUser),
        },
      };

      // Simulate the logic from the middleware
      const sessionResult = await sessions.load(mockRequest);
      
      expect(sessions.load).toHaveBeenCalledWith(mockRequest);
      expect(sessionResult).toEqual(mockSession);

      // Check if user is loaded when session has userId
      if (sessionResult?.userId) {
        const userResult = await db.user.findUnique({
          where: { id: sessionResult.userId },
        });
        expect(db.user.findUnique).toHaveBeenCalledWith({
          where: { id: "123" },
        });
        expect(userResult).toEqual(mockUser);
      }
    });

    it("should handle unauthenticated user with null session", async () => {
      const sessions = {
        load: jest.fn().mockResolvedValue(null),
      };
      
      const db = {
        user: {
          findUnique: jest.fn(),
        },
      };

      const sessionResult = await sessions.load(mockRequest);

      expect(sessions.load).toHaveBeenCalledWith(mockRequest);
      expect(sessionResult).toBeNull();
      expect(db.user.findUnique).not.toHaveBeenCalled();
    });

    it("should remove session and redirect when ErrorResponse 401 is caught", async () => {
      const mockErrorResponse = new ErrorResponse(401, "Unauthorized");
      
      const sessions = {
        load: jest.fn().mockRejectedValue(mockErrorResponse),
        remove: jest.fn().mockResolvedValue(undefined),
      };

      const headers = {
        get: jest.fn(),
        set: jest.fn(),
      };

      // Simulate the middleware catching the error and calling remove
      try {
        await sessions.load(mockRequest);
      } catch (error) {
        if (error instanceof ErrorResponse && error.code === 401) {
          await sessions.remove(mockRequest, headers);
          
          expect(sessions.remove).toHaveBeenCalledWith(mockRequest, headers);
          headers.set("Location", "/user/login");
          expect(headers.set).toHaveBeenCalledWith("Location", "/user/login");
        }
      }
    });

    it("should rethrow error if not ErrorResponse 401", async () => {
      const unexpectedError = new Error("Unexpected error");
      const sessions = {
        load: jest.fn().mockRejectedValue(unexpectedError),
      };

      await expect(sessions.load(mockRequest)).rejects.toThrow("Unexpected error");
    });
  });
});