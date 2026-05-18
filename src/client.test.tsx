import { jest } from '@jest/globals';

// Set up the mock before importing anything
const initClientMock = jest.fn();
jest.mock("rwsdk/client", () => ({
  initClient: initClientMock
}));

describe("Client initialization", () => {
  // Since we're not using clearAllMocks() in beforeEach (as that will clear all calls),
  // we ensure the module is imported exactly once for this describe block
  beforeAll(async () => {
    await import("./client");
  });

  it("should call initClient from rwsdk when imported", () => {
    // initClient should have been called once during module import
    expect(initClientMock).toHaveBeenCalledTimes(1);
  });

  it("should call initClient without any arguments", () => {
    // Check that initClient was called without any arguments
    expect(initClientMock).toHaveBeenCalledWith();
  });
});