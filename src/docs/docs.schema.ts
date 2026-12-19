import { z } from "zod";

// The minimal shape that Swagger UI and the sync test rely on.
export const openApiDocumentSchema = z.object({
  openapi: z.string().startsWith("3."),
  info: z.object({ title: z.string(), version: z.string() }),
  paths: z.record(z.string(), z.record(z.string(), z.unknown())),
});

export type OpenApiDocument = z.infer<typeof openApiDocumentSchema>;
