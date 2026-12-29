import type { APIRoute } from "astro";
import { handleAccountDelete, handleProfileUpdate } from "../../utils/auth";

export const PATCH: APIRoute = ({ request, cookies }) =>
  handleProfileUpdate({
    request,
    cookies,
    env: import.meta.env,
  });

export const DELETE: APIRoute = ({ url, cookies }) =>
  handleAccountDelete({
    url,
    cookies,
    env: import.meta.env,
  });
