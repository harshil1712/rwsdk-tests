// Setup the test environment before anything else
import { TextDecoder, TextEncoder } from 'util';
import { Buffer } from 'buffer';

// Polyfill globals that might be needed
Object.assign(global, { TextDecoder, TextEncoder, Buffer });

// Create manual mocks before importing anything
const mockSessions = {
  save: jest.fn(),
  load: jest.fn(),
};

const mockDb = {
  user: {
    create: jest.fn(),
    findUnique: jest.fn(),
  },
  credential: {
    create: jest.fn(),
    findUnique: jest.fn(),
    update: jest.fn(),
  },
};

const mockRequestInfo = {
  request: {
    url: "https://test.rp.com",
  },
  headers: new Headers(),
};

// Mock the cloudflare:workers module before importing
jest.mock("cloudflare:workers", () => {
  // Return a dynamic mock that respects the NODE_ENV
  return {
    get env() {
      const isDev = process.env.NODE_ENV === "development";
      return {
        WEBAUTHN_RP_ID: "test.rp.com",
        WEBAUTHN_APP_NAME: isDev ? "Development App" : "Test App"
      };
    }
  };
});

// Mock other modules with factory functions
jest.mock("@simplewebauthn/server", () => ({
  generateRegistrationOptions: jest.fn(),
  generateAuthenticationOptions: jest.fn(),
  verifyRegistrationResponse: jest.fn(),
  verifyAuthenticationResponse: jest.fn(),
}));

jest.mock("@/session/store", () => ({
  sessions: mockSessions,
}));

jest.mock("@/db", () => ({
  db: mockDb,
}));

jest.mock("rwsdk/worker", () => ({
  requestInfo: mockRequestInfo,
}));

// Now import after the mocks are set up
import {
  generateRegistrationOptions,
  generateAuthenticationOptions,
  verifyRegistrationResponse,
  verifyAuthenticationResponse,
  RegistrationResponseJSON,
  AuthenticationResponseJSON,
} from "@simplewebauthn/server";
import { startPasskeyRegistration, startPasskeyLogin, finishPasskeyRegistration, finishPasskeyLogin } from "./functions";

// Mock process.env.NODE_ENV for the functions
const originalEnv = process.env;
beforeEach(() => {
  process.env = {
    ...process.env,
    NODE_ENV: "test",
  };
});

afterEach(() => {
  process.env = originalEnv;
  jest.clearAllMocks();
});

describe("User Passkey Functions", () => {
  beforeEach(() => {
    // Default mocks for common operations
    mockSessions.load.mockResolvedValue({ challenge: "test-challenge" });
    mockSessions.save.mockResolvedValue(undefined);
    
    // Reset the mock implementations
    (generateRegistrationOptions as jest.MockedFunction<any>).mockClear();
    (generateAuthenticationOptions as jest.MockedFunction<any>).mockClear();
    (verifyRegistrationResponse as jest.MockedFunction<any>).mockClear();
    (verifyAuthenticationResponse as jest.MockedFunction<any>).mockClear();
  });

  describe("startPasskeyRegistration", () => {
    it("should generate registration options and save challenge", async () => {
      const mockOptions = {
        challenge: "test-challenge",
        rpName: "Test App",
        rpID: "test.rp.com",
        userName: "testuser",
        authenticatorSelection: {
          residentKey: "required",
          userVerification: "preferred",
        },
      };

      (generateRegistrationOptions as jest.MockedFunction<any>).mockResolvedValue(mockOptions);

      const result = await startPasskeyRegistration("testuser");

      expect(generateRegistrationOptions).toHaveBeenCalledWith({
        rpName: "Test App",
        rpID: "test.rp.com",
        userName: "testuser",
        authenticatorSelection: {
          residentKey: "required",
          userVerification: "preferred",
        },
      });
      expect(mockSessions.save).toHaveBeenCalledWith(expect.anything(), { challenge: "test-challenge" });
      expect(result).toEqual(mockOptions);
    });

    it("should handle development environment config", async () => {
      // Temporarily set environment to development
      const originalNodeEnv = process.env.NODE_ENV;
      process.env.NODE_ENV = "development";
      
      const mockOptions = {
        challenge: "dev-challenge",
        rpName: "Development App",
        rpID: "test.rp.com",
        userName: "testuser",
        authenticatorSelection: {
          residentKey: "required",
          userVerification: "preferred",
        },
      };

      (generateRegistrationOptions as jest.MockedFunction<any>).mockResolvedValue(mockOptions);

      const result = await startPasskeyRegistration("testuser");

      expect(generateRegistrationOptions).toHaveBeenCalledWith({
        rpName: "Development App",  // Should be Development App in dev mode
        rpID: "test.rp.com",
        userName: "testuser",
        authenticatorSelection: {
          residentKey: "required",
          userVerification: "preferred",
        },
      });
      expect(result).toEqual(mockOptions);
      
      // Restore original environment
      process.env.NODE_ENV = originalNodeEnv;
    });
  });

  describe("startPasskeyLogin", () => {
    it("should generate authentication options and save challenge", async () => {
      const mockOptions = {
        challenge: "login-challenge",
        rpID: "test.rp.com",
        userVerification: "preferred",
        allowCredentials: [],
      };

      (generateAuthenticationOptions as jest.MockedFunction<any>).mockResolvedValue(mockOptions);

      const result = await startPasskeyLogin();

      expect(generateAuthenticationOptions).toHaveBeenCalledWith({
        rpID: "test.rp.com",
        userVerification: "preferred",
        allowCredentials: [],
      });
      expect(mockSessions.save).toHaveBeenCalledWith(expect.anything(), { challenge: "login-challenge" });
      expect(result).toEqual(mockOptions);
    });
  });

  describe("finishPasskeyRegistration", () => {
    const mockRegistration: RegistrationResponseJSON = {
      id: "test-id",
      rawId: "test-raw-id",
      response: {
        clientDataJSON: "client-data",
        attestationObject: "attestation-object",
      },
      authenticatorAttachment: "platform",
      clientExtensionResults: {},
      type: "public-key",
    };

    it("should register a new user with passkey", async () => {
      const mockVerification = {
        verified: true,
        registrationInfo: {
          credential: {
            id: "cred-id",
            publicKey: "public-key",
            counter: 1,
          },
        },
      };

      (verifyRegistrationResponse as jest.MockedFunction<any>).mockResolvedValue(mockVerification);

      mockDb.user.create.mockResolvedValue({
        id: "user-id",
        username: "testuser",
      });

      mockDb.credential.create.mockResolvedValue({
        id: "credential-id",
      });

      const result = await finishPasskeyRegistration("testuser", mockRegistration);

      expect(verifyRegistrationResponse).toHaveBeenCalledWith({
        response: mockRegistration,
        expectedChallenge: "test-challenge",
        expectedOrigin: "https://test.rp.com",
        expectedRPID: "test.rp.com",
      });

      expect(mockDb.user.create).toHaveBeenCalledWith({
        data: {
          username: "testuser",
        },
      });

      expect(mockDb.credential.create).toHaveBeenCalledWith({
        data: {
          userId: "user-id",
          credentialId: "cred-id",
          publicKey: "public-key",
          counter: 1,
        },
      });

      expect(result).toBe(true);
    });

    it("should return false if no challenge exists in session", async () => {
      mockSessions.load.mockResolvedValue(null);

      const result = await finishPasskeyRegistration("testuser", mockRegistration);

      expect(result).toBe(false);
      expect(verifyRegistrationResponse).not.toHaveBeenCalled();
    });

    it("should return false if verification fails", async () => {
      (verifyRegistrationResponse as jest.MockedFunction<any>).mockResolvedValue({ verified: false });

      const result = await finishPasskeyRegistration("testuser", mockRegistration);

      expect(verifyRegistrationResponse).toHaveBeenCalled();
      expect(result).toBe(false);
    });

    it("should return false if registration info is missing", async () => {
      (verifyRegistrationResponse as jest.MockedFunction<any>).mockResolvedValue({ verified: true, registrationInfo: null });

      const result = await finishPasskeyRegistration("testuser", mockRegistration);

      expect(verifyRegistrationResponse).toHaveBeenCalled();
      expect(result).toBe(false);
    });
  });

  describe("finishPasskeyLogin", () => {
    const mockLogin: AuthenticationResponseJSON = {
      id: "existing-cred-id",
      rawId: "test-raw-id",
      response: {
        clientDataJSON: "client-data",
        authenticatorData: "auth-data",
        signature: "signature",
        userHandle: "user-handle",
      },
      authenticatorAttachment: "platform",
      clientExtensionResults: {},
      type: "public-key",
    };

    it("should successfully authenticate user with passkey", async () => {
      const mockCredential = {
        id: "credential-id",
        credentialId: "existing-cred-id",
        publicKey: "public-key",
        counter: 1,
        userId: "user-id",
      };

      const mockUser = {
        id: "user-id",
        username: "testuser",
      };

      const mockVerification = {
        verified: true,
        authenticationInfo: {
          newCounter: 2,
        },
      };

      mockDb.credential.findUnique.mockResolvedValue(mockCredential);
      mockDb.user.findUnique.mockResolvedValue(mockUser);

      (verifyAuthenticationResponse as jest.MockedFunction<any>).mockResolvedValue(mockVerification);

      const result = await finishPasskeyLogin(mockLogin);

      expect(mockDb.credential.findUnique).toHaveBeenCalledWith({
        where: {
          credentialId: "existing-cred-id",
        },
      });

      expect(verifyAuthenticationResponse).toHaveBeenCalledWith({
        response: mockLogin,
        expectedChallenge: "test-challenge",
        expectedOrigin: "https://test.rp.com",
        expectedRPID: "test.rp.com",
        requireUserVerification: false,
        credential: {
          id: "existing-cred-id",
          publicKey: "public-key",
          counter: 1,
        },
      });

      expect(mockDb.credential.update).toHaveBeenCalledWith({
        where: {
          credentialId: "existing-cred-id",
        },
        data: {
          counter: 2,
        },
      });

      expect(mockSessions.save).toHaveBeenCalledWith(expect.anything(), {
        userId: "user-id",
        challenge: null,
      });

      expect(result).toBe(true);
    });

    it("should return false if no challenge exists in session", async () => {
      mockSessions.load.mockResolvedValue(null);

      const result = await finishPasskeyLogin(mockLogin);

      expect(result).toBe(false);
      expect(mockDb.credential.findUnique).not.toHaveBeenCalled();
    });

    it("should return false if credential doesn't exist", async () => {
      mockDb.credential.findUnique.mockResolvedValue(null);

      const result = await finishPasskeyLogin(mockLogin);

      expect(mockDb.credential.findUnique).toHaveBeenCalledWith({
        where: {
          credentialId: "existing-cred-id",
        },
      });
      expect(result).toBe(false);
    });

    it("should return false if verification fails", async () => {
      const mockCredential = {
        id: "credential-id",
        credentialId: "existing-cred-id",
        publicKey: "public-key",
        counter: 1,
        userId: "user-id",
      };

      mockDb.credential.findUnique.mockResolvedValue(mockCredential);

      (verifyAuthenticationResponse as jest.MockedFunction<any>).mockResolvedValue({ verified: false });

      const result = await finishPasskeyLogin(mockLogin);

      expect(verifyAuthenticationResponse).toHaveBeenCalled();
      expect(result).toBe(false);
    });

    it("should return false if user doesn't exist", async () => {
      const mockCredential = {
        id: "credential-id",
        credentialId: "existing-cred-id",
        publicKey: "public-key",
        counter: 1,
        userId: "user-id",
      };

      const mockVerification = {
        verified: true,
        authenticationInfo: {
          newCounter: 2,
        },
      };

      mockDb.credential.findUnique.mockResolvedValue(mockCredential);
      mockDb.user.findUnique.mockResolvedValue(null);

      (verifyAuthenticationResponse as jest.MockedFunction<any>).mockResolvedValue(mockVerification);

      const result = await finishPasskeyLogin(mockLogin);

      expect(result).toBe(false);
    });
  });
});