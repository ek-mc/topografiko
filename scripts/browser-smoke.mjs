// Run after pnpm build with an already-installed Playwright module and Chromium.
// This is an offline integration test: external cadastral/TEE/elevation APIs are fixtures.
import assert from 'node:assert/strict';
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
const { chromium } = await import(process.env.PLAYWRIGHT_MODULE || 'playwright');
const root = path.resolve('dist/public');
const prefix = '/topografiko';
const ring = [[23.8,38.1],[23.801,38.1],[23.801,38.101],[23.8,38.101],[23.8,38.1]];
const server = http.createServer((req,res) => {
 const url = decodeURIComponent(req.url.split('?')[0]);
 const p = path.resolve(root, '.' + (url.startsWith(prefix) ? url.slice(prefix.length) || '/' : url));
 if (!p.startsWith(root + path.sep) && p !== root) { res.writeHead(403).end(); return; }
 const file = fs.existsSync(p) && fs.statSync(p).isFile() ? p : path.join(root,'index.html');
 res.setHeader('Content-Type',file.endsWith('.js')?'application/javascript':file.endsWith('.css')?'text/css':'text/html');
 res.end(fs.readFileSync(file));
}).listen(0,'127.0.0.1');
let browser;
try {
 browser = await chromium.launch({headless:true,...(process.env.CHROMIUM_PATH?{executablePath:process.env.CHROMIUM_PATH}:{})});
 const page = await browser.newPage({viewport:{width:1440,height:1000},acceptDownloads:true});
 const errors = []; page.on('pageerror',e=>errors.push(String(e)));
 let lookups = 0;
 await page.route('https://**/*',async route => {
  const u = new URL(route.request().url());
  if (route.request().resourceType() === 'script') {
   const callback = u.searchParams.get('callback');
   assert.ok(callback && /^[A-Za-z0-9_.$]+$/.test(callback), 'Expected only fixture JSONP scripts');
   await route.fulfill({contentType:'application/javascript',body:callback + '("");'}); return;
  }
  if (u.hostname === 'services-eu1.arcgis.com') {
   const exact = u.searchParams.get('where') === "KAEK='050690803001'";
   if(exact) lookups++;
   const xy = u.searchParams.get('outSR') === '2100'
    ? [[482531.1,4217014.2],[482618.9,4217014.2],[482618.9,4217125.2],[482531.1,4217125.2],[482531.1,4217014.2]] : ring;
   await route.fulfill({json:{features:exact?[{attributes:{KAEK:'050690803001',AREA:9700},geometry:{rings:[xy]}}]:[]}});
  } else if (u.hostname === 'api.open-meteo.com') await route.fulfill({json:{elevation:[100,100,100,100]}});
  else await route.fulfill({json:{features:[]}});
 });
 await page.goto(`http://127.0.0.1:${server.address().port}${prefix}/`);
 await page.getByRole('button',{name:'Search',exact:true}).click();
 await page.getByText('Enter a KAEK first.',{exact:true}).waitFor();
 await page.getByPlaceholder('Enter KAEK').fill('050690803001');
 await page.getByRole('button',{name:'Search',exact:true}).click();
 await page.getByRole('button',{name:'Export',exact:true}).click();
 await page.getByRole('button',{name:'Parcel',exact:true}).waitFor();
 await page.getByText('Loading export data…',{exact:true}).waitFor({state:'hidden'});
 assert.ok(lookups >= 3, 'Home and Export must fetch real fixture-backed application paths');
 // The current full-export UI intentionally disables these buttons, not a passing download test.
 assert.ok(await page.getByRole('button',{name:'KML',exact:true}).isDisabled());
 assert.ok(await page.getByRole('button',{name:'GeoJSON',exact:true}).isDisabled());
 await page.getByRole('button',{name:'Parcel',exact:true}).click();
 const pending = page.waitForEvent('download');
 await page.getByRole('button',{name:'DXF',exact:true}).click();
 const download = await pending;
 assert.ok(download.suggestedFilename().endsWith('.dxf'));
 const dxf = fs.readFileSync(await download.path(),'utf8');
 assert.match(dxf,/EOF\s*$/); assert.match(dxf,/PARCEL_MAIN/);
 assert.equal((dxf.match(/\n0\nLINE\n/g)||[]).length,4);
 assert.ok(!/NaN|Infinity/.test(dxf)); assert.deepEqual(errors,[]);
 console.log('PASS production Chromium: empty-query validation, fixture-backed parcel lookup/navigation, actual four-edge DXF download, disabled KML/GeoJSON state; no page exceptions. External providers not verified.');
} finally { if(browser) await browser.close(); await new Promise(resolve=>server.close(resolve)); }
