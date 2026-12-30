import type { APIRoute } from "astro";
import { handleBillingOrderStatus } from "../../../../utils/auth";

export const GET: APIRoute = ({ params, cookies }) =>
  handleBillingOrderStatus({
    orderId: params.id ?? "",
    cookies,
    env: import.meta.env,
  });
