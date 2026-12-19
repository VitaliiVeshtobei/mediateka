import { readFile } from "node:fs/promises";
import createError from "http-errors";
import { parse } from "yaml";
import { logger } from "../logger.ts";
import { openApiDocumentSchema, type OpenApiDocument } from "./docs.schema.ts";

export const OPENAPI_FILE = new URL("../../docs/openapi.yaml", import.meta.url);

type LoadedDocument = {
  text: string;
  document: OpenApiDocument;
};

// Reads the file on every call, so the server starts without it and the page
// shows the current file.
export async function loadOpenApiDocument(
  file: URL = OPENAPI_FILE,
): Promise<LoadedDocument> {
  try {
    const text = await readFile(file, "utf8");
    const document = openApiDocumentSchema.parse(parse(text));
    return { text, document };
  } catch (error) {
    logger.error({ err: error }, "Cannot read the API description");
    throw createError(500, "Cannot read the API description");
  }
}
