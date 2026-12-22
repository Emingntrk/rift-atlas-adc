import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { resolve, extname, sep } from "node:path";

const root = fileURLToPath(new URL("../",import.meta.url)).replace(/[\\/]$/,"");
const types = {".html":"text/html; charset=utf-8",".css":"text/css; charset=utf-8",".js":"text/javascript; charset=utf-8",".json":"application/json; charset=utf-8",".svg":"image/svg+xml"};
const port = Number(process.env.PORT || 4173);
createServer(async (req,res) => {
  try {
    const pathname = decodeURIComponent(new URL(req.url,"http://localhost").pathname);
    const file = resolve(root, "." + (pathname === "/" ? "/index.html" : pathname));
    if (!file.startsWith(root + sep) || !types[extname(file)]) {res.writeHead(404).end(); return;}
    const body = await readFile(file);
    res.writeHead(200,{"Content-Type":types[extname(file)]}); res.end(body);
  } catch {res.writeHead(404).end();}
}).listen(port,"127.0.0.1",() => console.log("Rift Atlas: http://127.0.0.1:" + port));
