import type { APIRoute } from "astro";
import { handleBillingCheckout } from "../../../utils/auth";

export const POST: APIRoute = ({ request, cookies }) =>
  handleBillingCheckout({
    request,
    cookies,
    env: import.meta.env,
  });
