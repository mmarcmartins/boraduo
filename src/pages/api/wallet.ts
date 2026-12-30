import type { APIRoute } from "astro";
import { handleWalletGet } from "../../utils/auth";

export const GET: APIRoute = ({ url, cookies }) =>
  handleWalletGet({
    url,
    cookies,
    env: import.meta.env,
  });
