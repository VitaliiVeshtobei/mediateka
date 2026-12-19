import { mkdtemp, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { pathToFileURL } from "node:url";
import { isHttpError } from "http-errors";
import request from "supertest";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { app } from "../app.ts";
import { loadOpenApiDocument } from "./docs.service.ts";

describe("GET /docs", () => {
  it("serves the Swagger UI page without a session", async () => {
    const res = await request(app).get("/docs");

    expect(res.status).toBe(200);
    expect(res.type).toBe("text/html");
    expect(res.text).toContain('src="/docs/swagger-ui-bundle.js"');
  });

  it("serves the Swagger UI files from this server", async () => {
    const script = await request(app).get("/docs/swagger-ui-bundle.js");
    const styles = await request(app).get("/docs/swagger-ui.css");

    expect(script.status).toBe(200);
    expect(styles.status).toBe(200);
  });

  it.each([
    "/docs/index.html",
    "/docs/swagger-initializer.js",
    "/docs/package.json",
  ])("does not serve other package files: %s", async (path) => {
    const res = await request(app).get(path);

    expect(res.status).toBe(404);
    expect(res.body).toEqual({ message: "Route not found" });
  });
});

describe("GET /docs/openapi.yaml", () => {
  it("serves the description as YAML", async () => {
    const res = await request(app).get("/docs/openapi.yaml");

    expect(res.status).toBe(200);
    expect(res.type).toBe("application/yaml");
    expect(res.text).toContain("openapi: 3.1.0");
  });
});

describe("loadOpenApiDocument", () => {
  let dir = "";

  beforeAll(async () => {
    dir = await mkdtemp(join(tmpdir(), "mediateka-docs-"));
  });

  afterAll(async () => {
    await rm(dir, { recursive: true, force: true });
  });

  async function expectServerError(file: URL): Promise<void> {
    const error: unknown = await loadOpenApiDocument(file).catch(
      (err: unknown) => err,
    );
    expect(isHttpError(error) && error.status).toBe(500);
  }

  it("fails with 500 when the file is missing", async () => {
    await expectServerError(pathToFileURL(join(dir, "missing.yaml")));
  });

  it("fails with 500 when the file is not valid YAML", async () => {
    const file = join(dir, "broken.yaml");
    await writeFile(file, "openapi: [3.1.0\n");

    await expectServerError(pathToFileURL(file));
  });

  it("fails with 500 when the file is not an OpenAPI description", async () => {
    const file = join(dir, "other.yaml");
    await writeFile(file, "name: not an api\n");

    await expectServerError(pathToFileURL(file));
  });
});
