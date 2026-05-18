// Mock for cloudflare:workers module

export class DurableObject {
  ctx: any;
  
  constructor(state: any, env: any) {
    this.ctx = {
      storage: state?.storage || {
        put: jest.fn(),
        get: jest.fn(),
        delete: jest.fn(),
      }
    };
  }
}