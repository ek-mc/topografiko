import assert from 'node:assert/strict';
import { test } from 'node:test';
import { stripClosingPoint, boundsFromPoints, centroidOfRing, projectPoint, pathFromRingWithBounds, transformToWebMercator, transformFromWebMercator, transformToGGRS87, transformFromGGRS87, toDXF, toGeoJSON, toKML } from '../client/src/lib/topografiko.ts';
const ring = [{x:23.8,y:38.1},{x:23.801,y:38.1},{x:23.801,y:38.101},{x:23.8,y:38.101},{x:23.8,y:38.1}];
test('closed parcel geometry preserves input and excludes duplicate centroid vertex',()=>{
 const original=JSON.stringify(ring); assert.equal(stripClosingPoint(ring).length,4);
 const c=centroidOfRing(ring); assert.ok(Math.abs(c.x-23.8005)<1e-10); assert.ok(Math.abs(c.y-38.1005)<1e-10);
 assert.equal(JSON.stringify(ring),original); assert.deepEqual(centroidOfRing([]),{x:0,y:0});
});
test('map projection anchors and round trips',()=>{
 assert.ok(transformToWebMercator(0,0).every(v=>Math.abs(v)<1e-8));
 for(const [forward,back] of [[transformToWebMercator,transformFromWebMercator],[transformToGGRS87,transformFromGGRS87]]) {
  const xy=forward(23.8,38.1); assert.ok(xy.every(Number.isFinite));const ll=back(...xy);
  assert.ok(Math.abs(ll[0]-23.8)<0.00001); assert.ok(Math.abs(ll[1]-38.1)<0.00001);
 }
 const xy=transformToGGRS87(23.8,38.1);assert.ok(xy[0]>470000&&xy[0]<500000); assert.ok(xy[1]>4200000&&xy[1]<4230000);
});
test('SVG parcel path is closed, centered and finite',()=>{
 const b=boundsFromPoints(ring);const c=projectPoint({x:23.8005,y:38.1005},b);assert.ok(Math.abs(c.x-160)<1e-7);assert.ok(Math.abs(c.y-160)<1e-7);
 const path=pathFromRingWithBounds(ring,b);assert.equal((path.match(/L/g)||[]).length,3); assert.ok(path.endsWith(' Z'));assert.ok(!/NaN|Infinity/.test(path));
 assert.equal(pathFromRingWithBounds([],b),'');
});
test('real DXF exporter produces parcel entities and valid terminated sections',()=>{
 const dxf=toDXF([{kaek:'050690803001',rings:[ring]}],{kaek:'050690803001',exportMode:'parcel',includeTitleBlock:false});
 assert.match(dxf,/\bSECTION\b/);assert.match(dxf,/\bENTITIES\b/);assert.equal((dxf.match(/\n0\nLINE\n/g)||[]).length,4);
 const xy=transformToGGRS87(ring[0].x,ring[0].y);assert.ok(dxf.includes(String(xy[0])));assert.ok(dxf.includes(String(xy[1])));assert.match(dxf,/PARCEL_MAIN/);assert.match(dxf,/EOF\s*$/);assert.ok(!/NaN|Infinity/.test(dxf));
});

test('GeoJSON and KML exporters preserve parcel coordinates and identity',()=>{
 const parcels=[{kaek:'050690803001',rings:[ring]}];
 const json=JSON.parse(toGeoJSON('parcel',parcels));assert.equal(json.type,'FeatureCollection');assert.equal(json.features.length,1);
 assert.equal(json.features[0].properties.kaek,parcels[0].kaek);assert.equal(json.features[0].geometry.type,'Polygon');
 assert.deepEqual(json.features[0].geometry.coordinates,[ring.map(p=>[p.x,p.y])]);
 const kml=toKML('parcel',parcels);assert.match(kml,/<name>050690803001<\/name>/);assert.ok(kml.includes(ring.map(p=>`${p.x},${p.y},0`).join(' ')));assert.ok(kml.endsWith('</kml>'));
});
