// Mock the rwsdk module before anything else
jest.mock("rwsdk/worker", () => ({
  defineScript: (fn: any) => fn,
}));

// Mock the modules before importing the actual seed script
jest.mock("@/db", () => ({
  db: {
    $executeRawUnsafe: jest.fn().mockResolvedValue(undefined),
    user: {
      create: jest.fn().mockResolvedValue({
        id: "1",
        username: "testuser",
      }),
    },
  },
  setupDb: jest.fn().mockResolvedValue(undefined),
}));

import { D1Database } from "@cloudflare/workers-types";
import { db, setupDb } from "@/db";
import seedScript from "./seed";

// Mock Cloudflare environment
const mockEnv = {
  DB: {
    prepare: jest.fn(),
    dump: jest.fn(() => Promise.resolve(new Uint8Array())),
  } as unknown as D1Database,
};

describe("Seed Script", () => {
  beforeEach(() => {
    // Reset mocks before each test
    jest.clearAllMocks();
  });

  it("should clear existing data and create a test user", async () => {
    // Spy on console.log to verify the output
    const consoleSpy = jest.spyOn(console, "log").mockImplementation();

    // Execute the seed logic
    await seedScript();

    // Verify that setupDb was called
    expect(setupDb).toHaveBeenCalled();

    // Verify that the database cleanup queries were executed
    expect(db.$executeRawUnsafe).toHaveBeenCalledWith(
      `\
    DELETE FROM User;
    DELETE FROM sqlite_sequence;
  `
    );

    // Verify that the test user was created
    expect(db.user.create).toHaveBeenCalledWith({
      data: {
        id: "1",
        username: "testuser",
      },
    });

    // Verify that the success message was logged
    expect(consoleSpy).toHaveBeenCalledWith("🌱 Finished seeding");

    // Restore console.log
    consoleSpy.mockRestore();
  });

  it("should handle database operations in the correct sequence", async () => {
    const consoleSpy = jest.spyOn(console, "log").mockImplementation();

    // Execute the seed logic
    await seedScript();

    // Verify that both operations were called
    expect(db.$executeRawUnsafe).toHaveBeenCalledTimes(1);
    expect(db.user.create).toHaveBeenCalledTimes(1);

    // Verify the call order by checking the mock call order
    // Check that $executeRawUnsafe was called before user.create
    const rawCallOrder = db.$executeRawUnsafe.mock.invocationCallOrder[0];
    const createUserCallOrder = db.user.create.mock.invocationCallOrder[0];

    expect(rawCallOrder).toBeLessThan(createUserCallOrder);

    consoleSpy.mockRestore();
  });

  it("should create the test user with correct data", async () => {
    await seedScript();

    expect(db.user.create).toHaveBeenCalledWith({
      data: {
        id: "1",
        username: "testuser",
      },
    });
  });
});