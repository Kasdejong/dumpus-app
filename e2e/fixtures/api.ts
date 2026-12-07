import type { BrowserContext } from "@playwright/test";

// The app talks to no dumpus server: every request to api.dumpus.app or an
// AWS host is recorded and blocked, and every other foreign host but the
// Discord CDN is reported as unexpected.

const CDN_ORIGIN = "https://cdn.discordapp.com";
const LOCAL_HOSTS = new Set(["localhost", "127.0.0.1"]);
const CORS = { "access-control-allow-origin": "*" };
// Every avatar and guild icon, a transparent pixel.
const PNG = Buffer.from(
  "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNkYAAAAAYAAjCB0C8AAAAASUVORK5CYII=",
  "base64",
);

const isServerHost = (hostname: string) =>
  hostname === "api.dumpus.app" || hostname.endsWith("amazonaws.com");

export class FakeApi {
  /** Every request to a dumpus or AWS host, as `METHOD url`. */
  readonly requests: string[] = [];
  /** Requests to any other host no mock stands in for. */
  readonly unexpected: string[] = [];

  async install(context: BrowserContext) {
    // Registered first so the CDN route below takes precedence over it.
    await context.route(
      (url) => !LOCAL_HOSTS.has(url.hostname),
      (route) => {
        const request = route.request();
        const entry = `${request.method()} ${request.url()}`;
        const { hostname } = new URL(request.url());
        (isServerHost(hostname) ? this.requests : this.unexpected).push(entry);
        return route.abort("blockedbyclient");
      },
    );
    await context.route(`${CDN_ORIGIN}/**`, (route) =>
      route.fulfill({ headers: CORS, contentType: "image/png", body: PNG }),
    );
  }
}
