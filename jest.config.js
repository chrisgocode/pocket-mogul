const PLATFORM = 'ios';

module.exports = {
  preset: `jest-expo/${PLATFORM}`,
  testMatch: ['<rootDir>/src/**/*.test.tsx'],
  moduleNameMapper: { '^@/(.*)$': '<rootDir>/src/$1' },
  transform: {
    '\\.[jt]sx?$': [
      'babel-jest',
      {
        presets: ['expo/internal/babel-preset'],
        caller: { name: 'metro', bundler: 'jest', platform: PLATFORM, supportsReactCompiler: true },
      },
    ],
  },
  maxWorkers: 2,
  cacheDirectory: '<rootDir>/node_modules/.cache/jest',
  testTimeout: 15_000,
};
