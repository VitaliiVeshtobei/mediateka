import { dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { Router } from "express";
import { getPage, getSpec } from "./docs.controller.ts";

const swaggerUiDir = dirname(
  fileURLToPath(import.meta.resolve("swagger-ui-dist/swagger-ui-bundle.js")),
);

// Only the files the page uses. The package also holds a demo page that loads
// a description from petstore.swagger.io.
const SWAGGER_UI_FILES = ["swagger-ui-bundle.js", "swagger-ui.css"];

export const docsRouter = Router();

docsRouter.get("/", getPage);
docsRouter.get("/openapi.yaml", getSpec);
for (const file of SWAGGER_UI_FILES) {
  docsRouter.get(`/${file}`, (_req, res) => {
    res.sendFile(file, { root: swaggerUiDir });
  });
}
