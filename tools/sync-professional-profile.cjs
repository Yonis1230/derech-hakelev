'use strict';
// Update the two hand-maintained landing pages; generated pages use the module.
const fs=require('node:fs'),path=require('node:path');
const profile=require('./professional-profile.cjs');
const root=path.resolve(__dirname,'../docs');
const identity=profile.identity+'.';
function meta(html, attribute, key, value) {
 return html.replace(new RegExp('(<meta '+attribute+'="'+key+'" content=")[^"]*(">)'),(_,start,end)=>start+value+end);
}
for(const file of ['index.html','pages/games/index.html']){
 const target=path.join(root,file);
 let html=fs.readFileSync(target,'utf8');
 html=html.replace(/<p data-professional-profile>[\s\S]*?<\/p>/g,'<p data-professional-profile>'+identity+'</p>');
 if(file==='index.html'){
  const title=profile.identity+' | דרך הכלב';
  html=html.replace(/<title>[^<]+<\/title>/,'<title>'+title+'</title>');
  html=meta(html,'property','og:title',title);
  html=meta(html,'name','description',identity+' מפגשים פרטניים וקבוצתיים בבאר שבע והסביבה, ומשחקים לשיח רגשי.');
  html=meta(html,'property','og:description',identity+' מפגשים בבאר שבע והסביבה, ומשחקים וכלים לשיח רגשי, לטיפול, לחינוך ולבית.');
  html=html.replace(/(<section class="hero">[\s\S]*?<span class="eyebrow">)[^<]+(<\/span>)/,(_,start,end)=>start+identity+end);
  html=html.replace(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g,(script,json)=>{
   const schema=JSON.parse(json);
   if(!schema['@graph'])return script;
   schema['@graph']=schema['@graph'].map(node=>node['@type']==='Person'&&node['@id']==='https://derech-hakelev.com/#yoni'?profile.person():node);
   return '<script type="application/ld+json">'+JSON.stringify(schema).replace(/</g,'\\u003c')+'</script>';
  });
 }else{
  html=meta(html,'name','description','משחקים וכלים לשיח רגשי שפיתח יוני סויסה, קרימינולוג קליני ומטפל רגשי בעזרת כלבים. קלפים, חוברת דיגיטלית ותיבת בריחה, עם כל הפרטים והמחירים.');
  html=meta(html,'property','og:description','משחקים וכלים שפיתח יוני סויסה, קרימינולוג קליני ומטפל רגשי בעזרת כלבים, למפגש, לכיתה ולבית.');
  html=html.replace('כלים שפיתחתי כדי ללמוד, להרגיש ולהתנסות יחד.','משחקים וכלים שפיתח יוני סויסה, קרימינולוג קליני ומטפל רגשי בעזרת כלבים, כדי ללמוד, להרגיש ולהתנסות יחד.');
  if(!html.includes('data-professional-profile>'))html=html.replace('<h2>נמצא יחד את הדרך שמתאימה לכם.</h2>','<h2>נמצא יחד את הדרך שמתאימה לכם.</h2>\n<p data-professional-profile>'+identity+'</p>');
  const schema='<script type="application/ld+json" data-professional-profile-schema>'+JSON.stringify({'@context':'https://schema.org',...profile.person()}).replace(/</g,'\\u003c')+'</script>';
  html=html.includes('data-professional-profile-schema')?html.replace(/<script type="application\/ld\+json" data-professional-profile-schema>[\s\S]*?<\/script>/,schema):html.replace('</head>',schema+'\n</head>');
 }
 fs.writeFileSync(target,html);
}
console.log('Updated homepage and games landing-page professional identity.');
