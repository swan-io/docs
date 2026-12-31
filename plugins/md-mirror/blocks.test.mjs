import fs from "node:fs";
import { describe, expect, it } from "vitest";
import { BLOCKS } from "./blocks/index.mjs";

// src/theme/MDXComponents.js takes some files whole (`import * as`): each export
// of such a file is a component a page can write. Read them from the source.
const ROOT = new URL("../../", import.meta.url);
const read = (file) => fs.readFileSync(new URL(file, ROOT), "utf8");
const registry = read("src/theme/MDXComponents.js");

function exportsOf(folder) {
  const file = ["index.jsx", "index.js"].map((f) => `src/components/${folder}/${f}`).find((f) => fs.existsSync(new URL(f, ROOT)));
  const source = read(file);
  const declared = [...source.matchAll(/^export (?:function|const) (\w+)/gm)].map((m) => m[1]);
  const listed = [...source.matchAll(/^export \{([^}]*)\}/gm)].flatMap((m) => m[1].split(",").map((s) => s.trim().split(/\s+as\s+/).pop()).filter(Boolean));
  return [...declared, ...listed];
}

const folders = [...registry.matchAll(/^import \* as (\w+) from '@site\/src\/components\/(\w+)'/gm)].map((m) => ({ alias: m[1], folder: m[2] }));
const all = folders.flatMap(({ folder }) => exportsOf(folder).map((name) => ({ name, folder })));

describe("blocks a page can write", () => {
  it("finds the registered files and their exports", () => {
    expect(folders.length).toBeGreaterThan(8);
    expect(all.length).toBeGreaterThan(90);
    for (const { alias } of folders) expect(registry).toContain(`...${alias},`);
  });

  it("have a renderer each", () => {
    expect(all.filter(({ name }) => !BLOCKS[name])).toEqual([]);
  });

  it("have a name of their own", () => {
    const names = all.map(({ name }) => name);
    expect(names.filter((name, i) => names.indexOf(name) !== i)).toEqual([]);
  });

  it("are components: a helper would be registered too", () => {
    expect(all.filter(({ name }) => !/^[A-Z]/.test(name))).toEqual([]);
  });
});
