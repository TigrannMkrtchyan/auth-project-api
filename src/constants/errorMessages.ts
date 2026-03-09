export const ErrorMessages = {
  auth: {
    fieldsRequired: "Email, password, and name are required",
    emailInUse: "Email already in use",
    credentialsRequired: "Email and password are required",
    invalidCredentials: "Invalid credentials",
    refreshTokenRequired: "Refresh token is required",
    invalidRefreshToken: "Invalid refresh token",
    userNotFound: "User not found",
    accessTokenRequired: "Access token required",
    invalidOrExpiredToken: "Invalid or expired token",
    accountLocked: "Account is locked due to multiple failed login attempts. Please try again later",
    invalidOrExpiredResetToken: "Invalid or expired reset token",
  },
  mfa: {
    alreadyEnabled: "MFA is already enabled",
    setupRequired: "MFA setup has not been initiated",
    tokenRequired: "Authenticator code is required",
  },
  user: {
    notFound: "User not found",
  },
  general: {
    internalServerError: "Internal server error",
  },
} as const;
