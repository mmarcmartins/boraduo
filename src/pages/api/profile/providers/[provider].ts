import type { APIRoute } from "astro";
import {
  handleProfileProviderLink,
  handleProfileProviderUnlink,
} from "../../../../utils/auth";

export const POST: APIRoute = ({ params, cookies }) =>
  handleProfileProviderLink({
    provider: params.provider,
    cookies,
    env: import.meta.env,
  });

export const DELETE: APIRoute = ({ params, cookies }) =>
  handleProfileProviderUnlink({
    provider: params.provider,
    cookies,
    env: import.meta.env,
  });
