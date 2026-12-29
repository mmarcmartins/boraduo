import type { APIRoute } from "astro";
import { handleQueueJoin } from "../../../utils/auth";

export const POST: APIRoute = ({ request, cookies }) =>
  handleQueueJoin({
    request,
    cookies,
    env: import.meta.env,
  });
