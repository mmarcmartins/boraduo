import type { APIRoute } from "astro";
import { handleOnboardingSubmit } from "../../utils/auth";

export const POST: APIRoute = ({ request, url, cookies }) =>
  handleOnboardingSubmit({
    request,
    url,
    cookies,
    env: import.meta.env,
  });
