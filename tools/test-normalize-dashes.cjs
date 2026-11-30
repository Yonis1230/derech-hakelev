'use strict';
const {test}=require('node:test');
const assert=require('node:assert/strict');
const crypto=require('node:crypto');
const normalize=require('./normalize-dashes.cjs');
const {articleDocument}=require('./article-search-model.cjs');
test('displayed dash variants become ASCII hyphens without changing surrounding text',()=>{
 assert.equal(normalize('א–ב — ג־ד ‐ ה‑ו ‒ ז−ח'),'א-ב - ג-ד - ה-ו - ז-ח');
 assert.equal(normalize('ASCII - unchanged'),'ASCII - unchanged');
});
test('external URLs remain verbatim, including Unicode path characters',()=>{
 const url='https://example.test/path–name?q=one־two';
 assert.equal(normalize('קישור — '+url+' והמשך־טקסט'),'קישור - '+url+' והמשך-טקסט');
});
test('article search typography changes without breaking published content hashes',()=>{
 const intro='מפגש הורה־ילד — קשר';
 const model=articleDocument({slug:'example',title:'כותרת',intro,sections:[],references:[]});
 assert.equal(model.intro.id,'article-paragraph-'+crypto.createHash('sha256').update(intro).digest('hex').slice(0,12));
 assert.equal(model.record.entries[1].text,'מפגש הורה-ילד - קשר');
 assert.equal(model.record.entries[1].id,model.intro.id);
 assert.equal(model.intro.text,intro);
});
