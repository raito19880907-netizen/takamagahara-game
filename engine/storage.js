export function makeSafeStorage(keyPrefix="takamagahara:"){
  // Some environments block localStorage on file://. Fall back to memory.
  let mem = new Map();
  let ls = null;
  try{
    ls = window.localStorage;
    // test write
    const tkey = keyPrefix + "__test__";
    ls.setItem(tkey, "1");
    ls.removeItem(tkey);
  }catch(e){
    ls = null;
  }
  return {
    get(key){
      const k = keyPrefix + key;
      if(ls){
        const v = ls.getItem(k);
        return v;
      }
      return mem.get(k) ?? null;
    },
    set(key, value){
      const k = keyPrefix + key;
      if(ls){
        ls.setItem(k, value);
      }else{
        mem.set(k, value);
      }
    },
    remove(key){
      const k = keyPrefix + key;
      if(ls){
        ls.removeItem(k);
      }else{
        mem.delete(k);
      }
    }
  };
}

export function safeParse(jsonStr, fallback){
  try{
    if(!jsonStr) return fallback;
    return JSON.parse(jsonStr);
  }catch(e){
    return fallback;
  }
}