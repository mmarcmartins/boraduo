import type { APIRoute } from "astro";
import { handleAuthLogout } from "../../../utils/auth";

export const POST: APIRoute = ({ request, url, cookies }) =>
  handleAuthLogout({
    request,
    url,
    cookies,
    env: import.meta.env,
  });
