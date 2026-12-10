export const SESSION_COOKIE_NAME = "convene_session";
export const SESSION_MAX_AGE_SECONDS = 60 * 60 * 24 * 7; // 7 days

export const AUTH_ROUTES = {
  login: "/login",
  register: "/register",
  afterLogin: "/dashboard",
} as const;

export const ADMIN_ROUTES = {
  login: "/admin/login",
  home: "/admin",
} as const;
