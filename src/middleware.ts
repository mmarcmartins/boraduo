import { defineMiddleware } from "astro:middleware";
import {
  createAuthClient,
  handleSessionMiddleware,
  readAuthClientConfig,
} from "./utils/auth";

export const onRequest = defineMiddleware((context, next) =>
  handleSessionMiddleware({
    url: context.url,
    cookies: context.cookies,
    locals: context.locals,
    getClient: () => createAuthClient(readAuthClientConfig(import.meta.env)),
    next,
    redirect: context.redirect,
  }),
);
