export const sign = jest.fn(() => "fake-jwt-token");

export const verify = jest.fn(() => ({
  id: "abc123"   // ALWAYS return this user
}));
