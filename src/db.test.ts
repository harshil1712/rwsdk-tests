import { setupDb, db } from './db';

// Mock the Prisma dependencies before importing them
jest.mock('@generated/prisma', () => ({
  PrismaClient: jest.fn(),
}));

jest.mock('@prisma/adapter-d1', () => ({
  PrismaD1: jest.fn(),
}));

import { PrismaClient } from '@generated/prisma';
import { PrismaD1 } from '@prisma/adapter-d1';

const mockPrismaClient = jest.mocked(PrismaClient);
const mockPrismaD1 = jest.mocked(PrismaD1);

describe('db', () => {
  let mockEnv: Env;
  let mockDbInstance: jest.Mocked<PrismaClient>;
  let mockQueryRaw: jest.Mock;

  beforeEach(() => {
    // Reset mocks
    jest.clearAllMocks();

    // Create a mock DB binding for the environment
    const mockD1Database = {} as D1Database;
    mockEnv = {
      DB: mockD1Database,
    } as unknown as Env;

    // Create mock methods for the Prisma client
    mockQueryRaw = jest.fn().mockResolvedValue([{ '1': 1 }]);
    mockDbInstance = {
      $queryRaw: mockQueryRaw,
      $connect: jest.fn(),
      $disconnect: jest.fn(),
    } as unknown as jest.Mocked<PrismaClient>;

    // Mock the PrismaClient constructor to return our mock instance
    mockPrismaClient.mockImplementation(() => mockDbInstance);
  });

  describe('setupDb', () => {
    it('should initialize the db instance with PrismaClient', async () => {
      await setupDb(mockEnv);

      // Check that PrismaClient was instantiated with the correct parameters
      expect(mockPrismaClient).toHaveBeenCalledWith({
        adapter: expect.any(Object),
      });
    });

    it('should use PrismaD1 adapter with the provided DB environment variable', async () => {
      await setupDb(mockEnv);

      // Check that PrismaD1 was called with the DB from env
      expect(mockPrismaD1).toHaveBeenCalledWith(mockEnv.DB);

      // Verify the adapter was passed to PrismaClient
      const calledWith = mockPrismaClient.mock.calls[0][0];
      expect(calledWith.adapter).toBeDefined(); // Adapter should be defined
      expect(mockPrismaD1).toHaveBeenCalled(); // Make sure PrismaD1 constructor was called
    });

    it('should execute SELECT 1 query as a workaround after initialization', async () => {
      await setupDb(mockEnv);

      // Verify the SELECT 1 query was called
      expect(mockQueryRaw).toHaveBeenCalledTimes(1);

      // The raw query is a template literal, so we verify with expect.anything()
      expect(mockQueryRaw).toHaveBeenCalledWith(expect.anything());
    });

    it('should handle different environments correctly', async () => {
      const anotherMockEnv = {
        DB: {} as D1Database,
      } as unknown as Env;

      await setupDb(anotherMockEnv);

      // Ensure that PrismaD1 is called with the correct DB instance
      expect(mockPrismaD1).toHaveBeenCalledWith(anotherMockEnv.DB);
    });

    it('should propagate errors from PrismaClient instantiation', async () => {
      const error = new Error('Failed to create Prisma client');
      mockPrismaClient.mockImplementation(() => {
        throw error;
      });

      await expect(setupDb(mockEnv)).rejects.toThrow('Failed to create Prisma client');
    });

    it('should propagate errors from SELECT 1 query', async () => {
      const queryError = new Error('Query failed');
      mockQueryRaw.mockRejectedValue(queryError);

      await expect(setupDb(mockEnv)).rejects.toThrow(queryError);
    });

    it('should be callable multiple times', async () => {
      // First call
      await setupDb(mockEnv);

      // Second call
      await setupDb(mockEnv);

      // Both calls should work without issues
      expect(mockPrismaClient).toHaveBeenCalledTimes(2);
      expect(mockQueryRaw).toHaveBeenCalledTimes(2);
    });
  });

  describe('exports', () => {
    it('should export the db instance', () => {
      // The export is tested as part of the setupDb test since setupDb assigns to db
      // We just verify that db is available as an export
      expect(db).toBeDefined();
    });
  });
});