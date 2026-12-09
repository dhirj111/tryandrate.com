declare module "sanitize-html" {
  interface IOptions {
    allowedTags?: string[] | false;
    allowedAttributes?: Record<string, string[] | boolean> | false;
    allowedSchemes?: string[];
    allowedSchemesByTag?: Record<string, string[]>;
    transformTags?: Record<
      string,
      string | ((tagName: string, attribs: Record<string, string>) => { tagName: string; attribs: Record<string, string> })
    >;
  }
  function sanitizeHtml(dirty: string, options?: IOptions): string;
  export = sanitizeHtml;
}
