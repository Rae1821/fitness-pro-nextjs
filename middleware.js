export { default } from "next-auth/middleware";

export const config = {
  matcher: [
    "/dashboard",
    "/create-workout",
    "/edit-workout",
    "/plan-workout",
    "/calendar",
  ],
};
