// Each completed filename records its encoded size so the index can be rebuilt after an exit.
export function pageCache(call) {
  const dir = 'page-images-v1';
  const budget = 192 * 1024 * 1024;
  const chunk = 192 * 1024;
  const entries = new Map();
  let initialized, used = 0, writes = Promise.resolve();

  function init() {
    return initialized ??= (async()=>{
      const names = await call('files.list',{path:dir});
      for (const name of names.sort()) {
        const match = /^(\d+)_([a-f0-9-]+)_(\d+)\.webp$/.exec(name);
        if (!match) continue;
        const entry = {path:dir+'/'+name,size:Number(match[3])};
        entries.set(match[2],entry);
        used += entry.size;
      }
    })();
  }
  async function remove(key, entry) {
    await call('files.remove',{path:entry.path});
    if (entries.get(key) === entry) {
      entries.delete(key);
      used -= entry.size;
    }
  }
  async function read(key) {
    await init();
    const entry = entries.get(key);
    if (!entry) return null;
    try {
      const bytes = new Uint8Array(entry.size);
      for (let offset=0; offset<bytes.length;) {
        const part = atob(await call('files.read',{path:entry.path,offset}));
        if (!part.length || offset+part.length>bytes.length) throw Error('Invalid image length');
        for (let i=0;i<part.length;i++) bytes[offset++]=part.charCodeAt(i);
      }
      return await createImageBitmap(new Blob([bytes],{type:'image/webp'}));
    } catch {
      await remove(key,entry).catch(()=>{});
      return null;
    }
  }
  function store(key,canvas) {
    canvas.toBlob(blob=>{
      if (!blob || blob.size>budget) return;
      writes = writes.then(async()=>{
        await init();
        if (entries.has(key)) return;
        while (entries.size && (used+blob.size>budget || entries.size>=512)) {
          const [oldKey,entry] = entries.entries().next().value;
          await remove(oldKey,entry);
        }
        const path = dir+'/'+Date.now()+'_'+key+'_'+blob.size+'.webp';
        // All writes are serialized. The temporary file is replaced on the next write after interruption.
        const temp = dir+'/pending';
        for (let offset=0;offset<blob.size;offset+=chunk) {
          const bytes=new Uint8Array(await blob.slice(offset,offset+chunk).arrayBuffer());
          let binary='';
          for(let i=0;i<bytes.length;i+=8192) binary+=String.fromCharCode(...bytes.subarray(i,i+8192));
          await call('files.write',{path:temp,offset,data:btoa(binary)});
        }
        await call('files.move',{path:temp,to:path});
        entries.set(key,{path,size:blob.size});
        used+=blob.size;
      }).catch(()=>{}); // A full disk must never prevent reading.
    },'image/webp',0.95);
  }
  return {read,store};
}
