const test=require('node:test');const assert=require('node:assert/strict');const vm=require('node:vm');const fs=require('node:fs');
const code=fs.readFileSync('storepage.js','utf8');
const loader=code.slice(code.indexOf('async function loadImagesForProduct('),code.indexOf('// ----------------- render'));
test('gallery falls back to thumbnail and ignores blank entries',async()=>{
 const scope={ensureCloudAuto:x=>x};vm.createContext(scope);vm.runInContext(loader,scope);
 for(const images of [undefined,[],['',null,'  ']])assert.equal((await scope.loadImagesForProduct({images,thumbnail:'https://example.test/thumb.png'}))[0],'https://example.test/thumb.png');
 assert.equal((await scope.loadImagesForProduct({images:['https://example.test/gallery.png'],thumbnail:'thumb'}))[0],'https://example.test/gallery.png');
});
test('View opens a product even with no gallery, for thumbnail or video-only products',async()=>{
 const start=code.indexOf("document.body.addEventListener('click', async (e) => {");
 const handler=code.slice(start,code.indexOf('  // SHORTLIST toggle',start))+'});';
 for(const product of [{id:1,thumbnail:'thumb'},{id:1,videos:[{url:'video'}]},{id:1}]){
  let callback,opened;const scope={products:[product],ensureCloudAuto:x=>x,document:{body:{addEventListener:(_,cb)=>callback=cb}},openProductModal:p=>opened=p};
  vm.createContext(scope);vm.runInContext(loader+handler,scope);await callback({target:{dataset:{id:'1'},matches:()=>true}});assert.equal(opened,product);
 }
});
