const nextJest = require('next/jest')({ dir: './' });

/** @type {import('jest').Config} */
const createJestConfig = nextJest({
    testEnvironment: 'jest-environment-jsdom',
    setupFilesAfterEnv: ['<rootDir>/jest.setup.ts'],
    moduleNameMapper: {
        '^@/(.*)$': '<rootDir>/src/$1',
    },
    testMatch: ['**/src/__tests__/**/*.test.ts?(x)'],
});

module.exports = createJestConfig;
