import { describe, expect, it } from "vitest";
import { apiRouters } from "../app.ts";
import { loadOpenApiDocument } from "./docs.service.ts";

const HTTP_METHODS = new Set([
  "get",
  "put",
  "post",
  "delete",
  "options",
  "head",
  "patch",
  "trace",
]);

// "GET /media/{id}" for every route the code mounts.
function routesInCode(): string[] {
  const routes = new Set<string>();
  for (const [prefix, router] of Object.entries(apiRouters)) {
    for (const layer of router.stack) {
      if (layer.route === undefined) {
        continue;
      }
      const path = `${prefix}${layer.route.path === "/" ? "" : layer.route.path}`;
      const openApiPath = path.replace(/:(\w+)/g, "{$1}");
      for (const handler of layer.route.stack) {
        routes.add(`${handler.method.toUpperCase()} ${openApiPath}`);
      }
    }
  }
  return [...routes].sort();
}

async function routesInDescription(): Promise<string[]> {
  const { document } = await loadOpenApiDocument();
  return Object.entries(document.paths)
    .flatMap(([path, item]) =>
      Object.keys(item)
        .filter((key) => HTTP_METHODS.has(key))
        .map((method) => `${method.toUpperCase()} ${path}`),
    )
    .sort();
}

describe("docs/openapi.yaml", () => {
  it("describes exactly the routes and methods the code has", async () => {
    expect(await routesInDescription()).toEqual(routesInCode());
  });
});
