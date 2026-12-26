// Run after npm run build with node --test tests/installed-simulators.test.mjs
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { dashboardTemplates } from "../src/templates/dashboard-studio/registry.ts";

const output = new URL("../.next/server/app/",import.meta.url);
test("installed apps have independent scopes",()=>{
  for (const app of dashboardTemplates) {
    const others=dashboardTemplates.filter(t=>t.id!==app.id);
    assert.ok(others.every(t=>!t.id.startsWith(app.id)));
  }
});

for (const {id,name} of dashboardTemplates) {
  test(name+" launches in its own window with correctly sized icons",async()=>{
    const base="apps/"+id;
    const html=await readFile(new URL(base+".html",output),"utf8");
    const asset=file=>readFile(new URL(base+"/"+file+".body",output));
    const manifest=JSON.parse(await asset("manifest.webmanifest"));
    assert.ok(html.includes('href="/'+base+'/manifest.webmanifest"'));
    assert.ok(html.includes('href="/'+base+'/180.png"'));
    assert.equal(manifest.display,"standalone");
    assert.equal(manifest.short_name,name);
    for (const key of ["id","start_url","scope"]) assert.equal(manifest[key],"/"+base);
    for(const size of [180,192,512]){
      if(size!==180) assert.ok(manifest.icons.some(icon=>icon.src==="/"+base+"/"+size+".png"));
      const png=await asset(size+".png");
      assert.equal(png.readUInt32BE(16),size);
      assert.equal(png.readUInt32BE(20),size);
    }
  });
}
