export const ROUTES = {
  home: "/",
  login: "/login",
  signup: "/signup",
  forgotPassword: "/forgot-password",
  dashboard: "/dashboard",
  profile: "/profile",
  scanner: "/scanner",
  websites: "/websites",
  history: "/history",
  settings: "/settings",
} as const;

export const PROTECTED_ROUTE_PREFIXES = [
  "/dashboard",
  "/profile",
  "/scanner",
  "/websites",
  "/history",
  "/settings",
] as const;