'use strict';
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const profile=require('./professional-profile.cjs');
const normalizeDashes=require('./normalize-dashes.cjs');
const articles=require('./articles-content.cjs').filter(article=>article.status==='approved');
const route=require('./article-routes.cjs');
const root=path.resolve(__dirname,'../docs');
const read=file=>fs.readFileSync(path.join(root,file),'utf8');
const schemas=html=>[...html.matchAll(/<script\b[^>]*type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/g)].map(match=>JSON.parse(match[1]));
function personMatches(person){
 assert.equal(person.name,profile.name);
 assert.deepEqual(person.jobTitle,profile.person().jobTitle);
 assert.equal(person.description,profile.description);
 assert.equal(person.hasCredential.length,3);
 assert(person.hasCredential.some(credential=>credential.recognizedBy?.name==='משרד הבריאות'));
}
const home=read('index.html');
assert(!home.includes('בעל תואר שני בקרימינולוגיה קלינית'));
assert(home.includes(profile.identity+'.'));
const about=home.match(/<section class="about section"[\s\S]*?<\/section>/)[0];
assert(about.includes('קרימינולוג קליני (<bdi dir="ltr">M.A.</bdi>)'));
assert(about.includes('בעל תעודת מקצוע מטעם משרד הבריאות'));
assert(about.includes('תואר ראשון בקרימינולוגיה ותואר שני בקרימינולוגיה קלינית עם תזה'));
personMatches(schemas(home).flatMap(schema=>schema['@graph']||[]).find(node=>node['@type']==='Person'));
const games=read('pages/games/index.html');
assert(games.includes(profile.identity+'.'));
personMatches(schemas(games).find(node=>node['@type']==='Person'));
for(const article of articles){
 const html=read(route(article)+'/index.html');
 assert(html.match(/<div class="article-meta">[\s\S]*?<\/div>/)[0].includes(profile.identity));
 const schema=schemas(html).find(node=>node['@type']==='Article');
 personMatches(schema.author);
 assert.equal(schema.headline,normalizeDashes(article.title));
 assert.equal(schema.description,normalizeDashes(article.description));
 assert.equal(schema.datePublished,article.publishedOn);
}
let products=0;
for(const id of fs.readdirSync(path.join(root,'pages/games/products'))){
 const file='pages/games/products/'+id+'/index.html';
 if(!fs.existsSync(path.join(root,file)))continue;
 const html=read(file);
 assert(html.includes(profile.identity+'.'));
 personMatches(schemas(html).flatMap(schema=>schema['@graph']||[]).find(node=>node['@type']==='Person'));
 products++;
}
assert.equal(products,9);
assert(home.includes('<h3>תואר שני בקרימינולוגיה קלינית עם תזה</h3>'));
assert(home.includes('<h3>תואר ראשון בקרימינולוגיה</h3>'));
console.log('PASS professional identity, academic details and Ministry of Health credential; home/catalog metadata and Person schemas; '+articles.length+' article bylines and authors; '+products+' product profiles; academic certificate labels and authored article metadata preserved.');
