(function () {
  'use strict';
  const key='daijin-xhs-draft-v1';
  let version=0, nativeStorage=false, queue=Promise.resolve(), resizeTimer, windowRevision=0;
  function api(){return window.xhs && window.xhs.miniTool;}
  function has(name){const tool=api();return !!tool && typeof tool[name]==='function';}
  function boundedCall(promise){return new Promise((resolve,reject)=>{const timer=setTimeout(()=>reject(new Error('操作暂未完成')),8000);Promise.resolve(promise).then(value=>{clearTimeout(timer);resolve(value);},error=>{clearTimeout(timer);reject(error);});});}
  function readVersion(options){return Math.floor((Number(options && options.miniToolEnv && options.miniToolEnv.buildVersion)||0)/1000);}
  function setHeight(){document.documentElement.style.setProperty('--app-height',window.innerHeight+'px');}
  async function windowInfo(){
    if(version<9490||!has('getWindowInfo'))return;
    const revision=++windowRevision;
    try{
      const info=await boundedCall(api().getWindowInfo());
      if(revision!==windowRevision)return;
      const root=document.documentElement, safe=info.safeArea||{}, menu=info.menuButtons||{};
      let top=Math.max(0,Number(safe.top)||0);
      Object.keys(menu).forEach(name=>{const box=menu[name];if(box && Number.isFinite(box.bottom))top=Math.max(top,box.bottom+8);});
      root.style.setProperty('--menu-top',Math.max(0,top)+'px');
      if(Number.isFinite(info.windowHeight) && info.windowHeight>100)root.style.setProperty('--app-height',info.windowHeight+'px');
      if(Number.isFinite(safe.bottom) && Number.isFinite(info.windowHeight))root.style.setProperty('--safe-area-inset-bottom',Math.max(0,info.windowHeight-safe.bottom)+'px');
      if(Number.isFinite(safe.left))root.style.setProperty('--safe-area-inset-left',Math.max(0,safe.left)+'px');
      if(Number.isFinite(safe.right) && Number.isFinite(info.windowWidth))root.style.setProperty('--safe-area-inset-right',Math.max(0,info.windowWidth-safe.right)+'px');
    }catch(_){}
  }
  setHeight();
  window.addEventListener('resize',()=>{windowRevision++;setHeight();clearTimeout(resizeTimer);resizeTimer=setTimeout(windowInfo,150);});
  const ready=(async function(){
    version=readVersion(window.xhs && window.xhs.launchOptions);
    if(!version && has('getLaunchOptions')){try{version=readVersion(await boundedCall(api().getLaunchOptions()));}catch(_){}}
    nativeStorage=version>=9460 && has('getStorage') && has('setStorage');
    windowInfo();
  })();
  async function readValue(storageKey){
    await ready;
    try{
      let raw;
      if(nativeStorage){const result=await boundedCall(api().getStorage({key:storageKey}));raw=result.data;}
      else raw=localStorage.getItem(storageKey);
      return raw?JSON.parse(raw):null;
    }catch(_){return null;}
  }
  function writeValue(storageKey,value){
    const raw=JSON.stringify(value);
    queue=queue.then(async function(){
      await ready;
      try{
        if(nativeStorage)await api().setStorage({key:storageKey,data:raw});
        else localStorage.setItem(storageKey,raw);
        return true;
      }catch(_){return false;}
    });
    return queue;
  }
  async function saveImage(data){
    if(!has('saveImageToPhotosAlbum'))throw new Error('请在小红书内打开后保存到相册');
    let path=data;
    if(has('writeTempFile')){
      const file=await api().writeTempFile({data:data});
      if(!file || typeof file.filePath!=='string')throw new Error('图片生成未完成 请重试');
      path=file.filePath;
    }
    return api().saveImageToPhotosAlbum({filePath:path});
  }
  window.DaijinPlatform={ready:ready,readDraft:()=>readValue(key),writeDraft:value=>writeValue(key,value),readTutorial:()=>readValue("daijin-tutorial-v1"),writeTutorial:()=>writeValue("daijin-tutorial-v1",true),saveImage:saveImage,canSave:()=>has('saveImageToPhotosAlbum')};
})();
