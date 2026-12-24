import type { APIRoute } from "astro";
import { handleAuthStart } from "../../../utils/auth";

export const GET: APIRoute = ({ url, cookies }) =>
  handleAuthStart({
    url,
    cookies,
    env: import.meta.env,
  });
