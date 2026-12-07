// Validate this fork's MusicXML 4 test scores against the W3C schemas.
// version="4.0" uses the MusicXML 4.0 final schema (tag v4.0, 799e2def).
// version="4.1" uses the 4.1 draft schema from w3c/musicxml gh-pages (51243ac4).
// The schemas live in tools/schema/. Catalogs keep xmllint off the network.
import { spawnSync } from "child_process";
import { readdirSync, readFileSync } from "fs";
import path from "path";
import { fileURLToPath } from "url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const scoresDir = path.join(root, "test", "data");
const schemas = {
    "4.0": path.join(root, "tools", "schema", "musicxml-4.0"),
    "4.1": path.join(root, "tools", "schema", "musicxml-4.1"),
};

const scores = readdirSync(scoresDir).filter((name) => name.startsWith("test_mxl4_") && name.endsWith(".musicxml")).sort();
if (scores.length === 0) {
    console.error("check-mxl4-xsd: no test_mxl4_*.musicxml files");
    process.exit(1);
}

let failed = 0;
for (const name of scores) {
    const file = path.join(scoresDir, name);
    const version = readFileSync(file, "utf8").match(/<(?:score-partwise|score-timewise)\s+version="([^"]+)"/)?.[1];
    const schemaDir = schemas[version];
    if (!schemaDir) {
        console.error(`${name}: unsupported score-partwise version ${version ?? "(missing)"}`);
        failed++;
        continue;
    }
    const result = spawnSync("xmllint", [
        "--nonet",
        "--noout",
        "--schema", "musicxml.xsd",
        file,
    ], {
        cwd: schemaDir,
        env: { ...process.env, XML_CATALOG_FILES: path.join(schemaDir, "catalog.xml") },
        encoding: "utf8",
    });
    if (result.status !== 0) {
        failed++;
        const detail = (result.stderr || result.stdout || result.error?.message || "").trim();
        console.error(`${name}: invalid against MusicXML ${version}\n${detail}`);
    }
}

if (failed > 0) {
    console.error(`check-mxl4-xsd: ${failed} of ${scores.length} files failed`);
    process.exit(1);
}
console.log(`check-mxl4-xsd: ok (${scores.length} files)`);
