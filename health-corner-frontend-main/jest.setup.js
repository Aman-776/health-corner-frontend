/* eslint-env jest */

jest.mock('@react-native-async-storage/async-storage', () => ({
  getItem: jest.fn(),
  setItem: jest.fn(),
  removeItem: jest.fn(),
  clear: jest.fn(),
}));

jest.mock('./src/navigation/AppNavigator', () => {
  const React = require('react');
  const { View } = require('react-native');
  return function MockAppNavigator() {
    return React.createElement(View);
  };
});
