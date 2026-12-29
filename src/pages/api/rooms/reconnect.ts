import type { APIRoute } from "astro";
import { handleRoomReconnect } from "../../../utils/auth";

export const POST: APIRoute = ({ request, cookies }) =>
  handleRoomReconnect({
    request,
    cookies,
    env: import.meta.env,
  });
