import type { Request, Response } from "express";
import * as docsService from "./docs.service.ts";

// Every file comes from this server, so the page works offline.
const PAGE = `<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <title>mediateka API</title>
    <link rel="stylesheet" href="/docs/swagger-ui.css" />
  </head>
  <body>
    <div id="swagger-ui"></div>
    <script src="/docs/swagger-ui-bundle.js"></script>
    <script>
      // validatorUrl: null stops the badge request to validator.swagger.io.
      SwaggerUIBundle({
        url: "/docs/openapi.yaml",
        dom_id: "#swagger-ui",
        validatorUrl: null,
      });
    </script>
  </body>
</html>
`;

export async function getPage(_req: Request, res: Response): Promise<void> {
  // A broken description gives an error, not an empty page.
  await docsService.loadOpenApiDocument();
  res.type("html").send(PAGE);
}

export async function getSpec(_req: Request, res: Response): Promise<void> {
  const { text } = await docsService.loadOpenApiDocument();
  res.type("application/yaml").send(text);
}
