import type { APIRoute } from "astro";
import { handleDevSession } from "../../../utils/auth";

export const POST: APIRoute = ({ request, url, cookies }) =>
  handleDevSession({
    request,
    url,
    cookies,
    env: import.meta.env,
  });
