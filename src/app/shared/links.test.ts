// Mock the rwsdk/router module before importing link
jest.mock('rwsdk/router', () => ({
    defineLinks: jest.fn((routes) => {
        // Create a mock implementation that simulates the expected behavior
        const mockLink = {};

        routes.forEach(route => {
            const segments = route.split('/').filter(segment => segment !== '');

            if (route === '/') {
                mockLink['_'] = jest.fn(() => '/');
            } else if (segments.length > 0) {
                let current = mockLink;

                for (let i = 0; i < segments.length; i++) {
                    const segment = segments[i];

                    if (!current[segment]) {
                        if (i === segments.length - 1) {
                            current[segment] = jest.fn(() => route);
                        } else {
                            current[segment] = {};
                        }
                    }
                    current = current[segment];
                }
            }
        });

        return mockLink;
    })
}));

import { link } from './links';

describe('links', () => {
    test('should have the correct routes defined', () => {
        expect(link).toBeDefined();
        expect(typeof link).toBe('object');
    });

    test('should contain the home route', () => {
        expect(link._).toBeDefined();
        expect(typeof link._).toBe('function');
    });

    test('should contain the login route', () => {
        expect(link.user).toBeDefined();
        expect(link.user.login).toBeDefined();
        expect(typeof link.user.login).toBe('function');
    });

    test('should contain the logout route', () => {
        expect(link.user).toBeDefined();
        expect(link.user.logout).toBeDefined();
        expect(typeof link.user.logout).toBe('function');
    });

    test('should generate correct path for home route', () => {
        expect(link._()).toBe('/');
    });

    test('should generate correct path for login route', () => {
        expect(link.user.login()).toBe('/user/login');
    });

    test('should generate correct path for logout route', () => {
        expect(link.user.logout()).toBe('/user/logout');
    });

    test('should handle nested route calls properly', () => {
        // Verify that nested properties exist as expected
        expect(link.user).toBeDefined();
        expect(Object.keys(link.user)).toContain('login');
        expect(Object.keys(link.user)).toContain('logout');
    });
});