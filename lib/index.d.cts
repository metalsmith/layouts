import { Plugin } from "metalsmith";

declare function layouts(options: layouts.Options): Plugin;

declare namespace layouts {
  type Render = import("./index.js").Render;
  type RenderAsync = import("./index.js").RenderAsync;
  type Compile = import("./index.js").Compile;
  type CompileAsync = import("./index.js").CompileAsync;
  type JsTransformer = import("./index.js").JsTransformer;
  type Options = import("./index.js").Options;
}

export = layouts;