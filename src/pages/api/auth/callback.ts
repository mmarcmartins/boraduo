import type { APIRoute } from "astro";
import { handleAuthCallback } from "../../../utils/auth";

export const GET: APIRoute = ({ url, cookies }) =>
  handleAuthCallback({
    url,
    cookies,
    env: import.meta.env,
  });
