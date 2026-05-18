// Mock the rwsdk/auth module to avoid parsing issues during tests
jest.mock("rwsdk/auth", () => ({
  MAX_SESSION_DURATION: 24 * 60 * 60 * 1000, // 24 hours in milliseconds
}));

import { MAX_SESSION_DURATION } from "rwsdk/auth";
import { SessionDurableObject, Session } from "./durableObject";

// Mock Cloudflare DurableObjectState
class MockStorage {
  private store: Map<string, any> = new Map();

  async put<T>(key: string, value: T): Promise<void> {
    this.store.set(key, value);
  }

  async get<T>(key: string): Promise<T | undefined> {
    return this.store.get(key) as T;
  }

  async delete(key: string): Promise<void> {
    this.store.delete(key);
  }
}

class MockDurableObjectState {
  storage: MockStorage = new MockStorage();
}

// Mock environment object
const mockEnv: Env = {};

describe("SessionDurableObject", () => {
  let sessionDO: SessionDurableObject;
  let mockState: MockDurableObjectState;

  beforeEach(() => {
    mockState = new MockDurableObjectState();
    // @ts-ignore - for testing purposes, using mock state instead of real DurableObjectState
    sessionDO = new SessionDurableObject(mockState, mockEnv);
  });

  describe("saveSession", () => {
    it("should save a new session with provided userId and challenge", async () => {
      const userId = "test-user-id";
      const challenge = "test-challenge";

      const result = await sessionDO.saveSession({ userId, challenge });

      expect(result).toEqual({
        userId,
        challenge,
        createdAt: expect.any(Number),
      });
      expect(sessionDO["session"]).toEqual({
        userId,
        challenge,
        createdAt: result.createdAt,
      });
      // Check if session was stored in storage
      const storedSession = await mockState.storage.get<Session>("session");
      expect(storedSession).toEqual({
        userId,
        challenge,
        createdAt: result.createdAt,
      });
    });

    it("should save a session with null values for userId and challenge", async () => {
      const result = await sessionDO.saveSession({ userId: null, challenge: null });

      expect(result).toEqual({
        userId: null,
        challenge: null,
        createdAt: expect.any(Number),
      });
      expect(sessionDO["session"]).toEqual({
        userId: null,
        challenge: null,
        createdAt: result.createdAt,
      });
    });

    it("should default to null for userId and challenge when not provided", async () => {
      const result = await sessionDO.saveSession({});

      expect(result).toEqual({
        userId: null,
        challenge: null,
        createdAt: expect.any(Number),
      });
    });

    it("should overwrite existing session with new values", async () => {
      const firstResult = await sessionDO.saveSession({
        userId: "first-user",
        challenge: "first-challenge"
      });

      // Wait a moment to ensure different timestamps
      await new Promise(resolve => setTimeout(resolve, 1));

      const secondResult = await sessionDO.saveSession({
        userId: "second-user",
        challenge: "second-challenge"
      });

      expect(secondResult).toEqual({
        userId: "second-user",
        challenge: "second-challenge",
        createdAt: expect.any(Number),
      });
      expect(secondResult.createdAt).toBeGreaterThanOrEqual(firstResult.createdAt);
    });
  });

  describe("getSession", () => {
    it("should return the session if it's already loaded in memory", async () => {
      const savedSession = await sessionDO.saveSession({ 
        userId: "test-user", 
        challenge: "test-challenge" 
      });

      const result = await sessionDO.getSession();

      expect(result).toEqual({ 
        value: savedSession 
      });
    });

    it("should load session from storage if not in memory", async () => {
      // Save a session directly to storage to simulate it already exists
      const sessionData: Session = {
        userId: "stored-user",
        challenge: "stored-challenge",
        createdAt: Date.now(),
      };
      
      await mockState.storage.put<Session>("session", sessionData);

      const result = await sessionDO.getSession();

      expect(result).toEqual({ 
        value: sessionData 
      });
      expect(sessionDO["session"]).toEqual(sessionData);
    });

    it("should return error if no session exists in storage", async () => {
      const result = await sessionDO.getSession();

      expect(result).toEqual({ 
        error: "Invalid session" 
      });
    });

    it("should return error for expired session", async () => {
      // Create a session with createdAt in the past beyond MAX_SESSION_DURATION
      const expiredCreatedAt = Date.now() - MAX_SESSION_DURATION - 1000; // 1 second beyond max duration
      const expiredSession: Session = {
        userId: "expired-user",
        challenge: "expired-challenge",
        createdAt: expiredCreatedAt,
      };
      
      await mockState.storage.put<Session>("session", expiredSession);

      const result = await sessionDO.getSession();

      expect(result).toEqual({ 
        error: "Session expired" 
      });
      // Check that expired session was deleted
      const storedSession = await mockState.storage.get<Session>("session");
      expect(storedSession).toBeUndefined();
      expect(sessionDO["session"]).toBeUndefined();
    });

    it("should not return error for fresh session", async () => {
      const freshSession: Session = {
        userId: "fresh-user",
        challenge: "fresh-challenge",
        createdAt: Date.now(),
      };
      
      await mockState.storage.put<Session>("session", freshSession);

      const result = await sessionDO.getSession();

      expect(result).toEqual({ 
        value: freshSession 
      });
    });
  });

  describe("revokeSession", () => {
    it("should remove session from both memory and storage", async () => {
      // First save a session
      const savedSession = await sessionDO.saveSession({ 
        userId: "test-user", 
        challenge: "test-challenge" 
      });

      // Verify session exists
      expect(sessionDO["session"]).toEqual(savedSession);
      const storedSession = await mockState.storage.get<Session>("session");
      expect(storedSession).toEqual(savedSession);

      // Revoke the session
      await sessionDO.revokeSession();

      // Verify session is gone from both memory and storage
      expect(sessionDO["session"]).toBeUndefined();
      const afterRevokeStoredSession = await mockState.storage.get<Session>("session");
      expect(afterRevokeStoredSession).toBeUndefined();
    });

    it("should handle revoking non-existent session gracefully", async () => {
      // Initially there's no session
      expect(sessionDO["session"]).toBeUndefined();
      
      // Revoke should not throw error
      await expect(sessionDO.revokeSession()).resolves.not.toThrow();

      // Session should still be undefined
      expect(sessionDO["session"]).toBeUndefined();
    });
  });
});