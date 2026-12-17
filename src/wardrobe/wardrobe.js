import {cityItems,cityOrder,cityMap} from "./cities.js";
import {slots,items,featured} from "./catalog.mjs";
import {coordinate,openLibrary,outfitKey,suggestions} from "./looks.js";

let describe=()=>({ids:[],name:"卷毛小羊阿噗",city:"",theme:"卷毛小羊阿噗"});
export function currentLook(){return describe()}

export function initWardrobe(onChange, restored=[]){
  const ui=id=>document.getElementById("closet"+(id?"-"+id:""));
  const art=ui("art").content;
  const icon=name=>art.querySelector('[data-glyph="'+name+'"]').cloneNode(true);
  const images=new Map(Array.from(art.querySelectorAll("[data-photo]"),img=>[img.dataset.photo,img]));
  const image=id=>images.get(id).cloneNode(true);
  for(const item of cityItems)items.set(item.id,item);
  const panel=ui(), title=ui("title"), tabs=ui("tabs"), grid=ui("items"), list=ui("look");
  const close=ui("close"), open=ui("open"), back=ui("back");
  const review=ui("review"), clear=ui("clear"), shuffle=ui("shuffle");
  const selected=new Map(), locked=new Map(), library=openLibrary(items);
  const bySlot=new Map(slots.map(slot=>[slot.id,slot]));
  for(const id of restored){
    const piece=items.get(id);
    if(piece)selected.set(piece.slot,piece.id);
  }
  const categories=[{id:"featured",name:"精选",icon:"Sparkle"},...slots];
  const cityTab={id:"city",name:"城市",icon:"Buildings"};
  categories.splice(3,0,cityTab);
  const cityIndex=categories.indexOf(cityTab);
  const search=document.createElement("label");
  search.className="city-search";
  const input=document.createElement("input"),count=document.createElement("output");
  input.type="search";
  input.placeholder="搜城市、主题、面料或编号";
  input.setAttribute("aria-label","搜索城市、主题、面料或编号");
  input.setAttribute("aria-controls",grid.id);
  search.append(icon("MagnifyingGlass"),input,count);
  search.hidden=true;
  title.after(search);

  function button(className,caption){
    const btn=document.createElement("button");
    btn.type="button";
    btn.className=className;
    if(caption)btn.setAttribute("aria-label",caption);
    return btn;
  }
  function caption(text,cls){
    const node=document.createElement("span");
    node.textContent=text;
    if(cls)node.className=cls;
    return node;
  }
  function control(id,label,glyph,handler){
    const btn=button("",label);
    btn.id="closet-"+id;
    if(glyph)btn.append(icon(glyph));
    btn.append(caption(label));
    btn.onclick=handler;
    return btn;
  }
  const cabinet=control("library","我的","FolderSimple",()=>showShelf("favorites"));
  cabinet.title="我的收藏、最近穿过和已保存的搭配";
  close.before(cabinet);
  const save=control("save","保存搭配","BookmarkSimple",openEditor);
  shuffle.before(save);
  const current=document.createElement("div");
  current.id="closet-current";
  const name=caption("","selected-name");
  const detail=document.createElement("a");
  detail.id="closet-detail";
  detail.target="_blank";
  detail.rel="noopener noreferrer";
  detail.append("查看细节",icon("ArrowUpRight"));
  const favorite=control("favorite","收藏","Heart",toggleFavorite);
  current.append(name,detail,favorite);
  list.before(current);
  const shelves=document.createElement("div");
  shelves.id="closet-shelves";
  shelves.setAttribute("role","group");
  shelves.setAttribute("aria-label","我的衣橱");
  const sections={favorites:"单品收藏",recent:"最近穿过",outfits:"我的搭配"};
  for(const [id,label] of Object.entries(sections)){
    const b=button("shelf-choice");
    b.append(label);b.dataset.shelf=id;b.onclick=()=>showShelf(id);
    shelves.append(b);
  }
  tabs.before(shelves);
  let active=0, editing=null, shelf="", lastPiece="", lastKey, positionKey="";
  const positions=new Map();
  const selectedIds=()=>slots.map(s=>selected.get(s.id)).filter(Boolean);
  describe=()=>{
    const ids=selectedIds(), body=items.get(selected.get("body"));
    const accent=items.get(selected.get("accessory"));
    const main=body?.city?body:accent?.city?accent:body||items.get(ids[0]);
    const set=suggestions.find(s=>s.name&&outfitKey(s.ids)===outfitKey(ids));
    return {ids,name:library.find(ids)?.name||set?.name||main?.name||"卷毛小羊阿噗",
      city:main?.city||"",theme:main?.title||main?.name||"卷毛小羊阿噗"};
  };

  const editor=document.createElement("dialog");
  editor.id="look-editor";
  editor.setAttribute("aria-labelledby","look-heading");
  editor.innerHTML='<form><h2 id="look-heading">保存搭配</h2>'+
    '<label>搭配名称<input id="look-name" autocomplete="off" maxlength="24" required></label>'+
    '<p>保存在当前浏览器，可以在「我的搭配」里重新试穿。</p>'+
    '<footer><button type="button">取消</button><button type="submit" id="look-confirm">保存</button></footer></form>';
  panel.append(editor);
  const field=editor.querySelector("input");
  const confirm=editor.querySelector("#look-confirm");
  editor.querySelector('button[type=button]').onclick=()=>editor.close();
  field.oninput=()=>{confirm.disabled=!field.value.trim()};
  editor.querySelector("form").onsubmit=e=>{
    e.preventDefault();
    if(!selected.size||!field.value.trim())return;
    library.save(field.value.trim(),selectedIds());
    editor.close();
    showShelf("outfits");
  };
  function openEditor(){
    if(!selected.size)return;
    field.value=describe().name.slice(0,24);
    confirm.disabled=false;
    editor.showModal();
    field.select();
  }
  function updateCurrent(){
    const item=items.get(lastPiece);
    current.hidden=!item||!list.hidden||shelf==="outfits";
    if(!item)return;
    name.textContent=item.name;
    detail.hidden=!item.city;
    if(item.city){
      const target=new URL(location.href);
      target.search="?cloth=1";
      target.hash="city/"+item.id.slice(4);
      detail.href=target.href;
      detail.setAttribute("aria-label","查看"+item.name+"的细节（新窗口）");
    }else detail.removeAttribute("href");
    const liked=library.favorites.includes(item.id);
    favorite.setAttribute("aria-pressed",liked);
    favorite.setAttribute("aria-label",(liked?"取消收藏":"收藏")+item.name);
    favorite.querySelector("span").textContent=liked?"已收藏":"收藏";
  }
  function toggleFavorite(){
    if(!lastPiece)return;
    const i=library.favorites.indexOf(lastPiece);
    if(i<0)library.favorites.unshift(lastPiece);
    else library.favorites.splice(i,1);
    library.write();
    if(shelf==="favorites")showShelf(shelf,false);
    else updateCurrent();
    if(!library.persistent)favorite.querySelector("span").textContent="仅本次";
  }
  function syncSelection(preferred){
    const ids=selectedIds(),key=outfitKey(ids);
    for(const [slot,id] of locked)if(selected.get(slot)!==id)locked.delete(slot);
    if(ids.includes(preferred))lastPiece=preferred;
    else if(!ids.includes(lastPiece))lastPiece=selected.get("body")||ids[0]||"";
    for(const tile of grid.querySelectorAll("[data-piece]")){
      const {piece,slot}=tile.dataset;
      tile.setAttribute("aria-pressed",piece ? selected.get(slot)===piece : !selected.has(slot));
    }
    for(const btn of grid.querySelectorAll("[data-combination]")){
      btn.setAttribute("aria-pressed",btn.dataset.combination===key);
    }
    ui("count").textContent=selected.size;
    review.setAttribute("aria-label","查看搭配清单，已选 "+selected.size+" 件");
    clear.disabled=save.disabled=!selected.size;
    shuffle.disabled=locked.size>=4||
      (active===cityIndex&&input.value.trim()!==""&&!matches().length);
    shuffle.title=locked.size>=4?"请先解锁一件单品":locked.size?"仅更换未锁定的单品":"按款式和配色随机搭配";
    updateCurrent();
    if(key===lastKey)return;
    lastKey=key;
    const names=ids.map(id=>items.get(id).name);
    ui("status").textContent=names.length?"已选"+names.join("、"):"尚未选择单品";
    onChange(selected);
  }
  function selectOutfit(ids){
    selected.clear();
    for(const id of ids)selected.set(items.get(id).slot,id);
    library.remember(ids);
  }
  function wear(ids){
    selectOutfit(ids);
    syncSelection(selected.get("body")||ids[0]);
  }
  function recommended(){
    const row=document.createElement("div");
    row.className="recommended-looks";
    row.setAttribute("role","group");
    row.setAttribute("aria-label","整套试穿");
    for(const {key,ids,name} of suggestions){
      if(!ids.every(id=>items.has(id)))continue;
      const label="试穿"+(name?name+"，":"")+ids.map(id=>items.get(id).name).join("、");
      const btn=button("suggested-look",label);
      btn.title=label;
      btn.dataset.lookId=key;
      btn.dataset.combination=outfitKey(ids);
      const main=items.get(ids[0]);
      const photo=art.querySelector('[data-look="'+key+'"]')?.cloneNode(true)||image(main.id);
      const check=caption("","picked");
      check.append(icon("Check"));
      const tag=caption(name||main.city);
      if(!name)tag.append(caption(" · "+main.title));
      btn.append(photo,tag,check);
      btn.onclick=()=>wear(ids);
      row.append(btn);
    }
    return row;
  }
  function tile(slot,item){
    const btn=button("garment");
    btn.dataset.slot=slot.id;
    btn.dataset.piece=item?.id||"";
    const picture=document.createElement("span");
    picture.className="piece-picture";
    picture.append(item?image(item.id):icon("Prohibit"));
    const tick=caption("");
    tick.className="picked";
    tick.append(icon("Check"));
    const name=caption(item?.name||"暂不选择");
    if(item?.city){
      btn.classList.add("city-piece");
      btn.title=item.name+" · "+item.type;
      btn.setAttribute("aria-label",btn.title);
      name.className="piece-name";
      const city=caption(item.city);
      city.className="piece-city";
      name.replaceChildren(city,caption(item.title));
      if(item.slot==="accessory"){
        const kind=caption(item.type);
        kind.className="city-kind";
        btn.append(kind);
      }
    }
    btn.append(picture,name,tick);
    btn.addEventListener("click",()=>{
      if(!item||selected.get(slot.id)===item.id)selected.delete(slot.id);
      else {
        selected.set(slot.id,item.id);
        library.remember([item.id]);
      }
      syncSelection(item?.id);
      if(editing)showList(slot.id);
    });
    return btn;
  }
  function matches(){
    const words=input.value.trim().split(/[ ·，、]+/).filter(Boolean);
    return cityOrder.filter(id=>(!editing||items.get(id).slot===editing)&&words.every(w=>items.get(id).search.includes(w)));
  }
  function stopBrowsing(){
    if(positionKey&&grid.clientHeight)positions.set(positionKey,grid.scrollTop);
    positionKey="";
  }
  function fill(ids,emptyText){
    const choices=ids.map(id=>{
      const item=items.get(id);
      return tile(bySlot.get(item.slot),item);
    });
    if(!choices.length)choices.push(caption(emptyText,"city-empty"));
    return choices;
  }
  function category(index){
    stopBrowsing();
    active=index;
    const current=categories[index];
    garmentTabs.forEach((tab,i)=>{
      tab.tabIndex=i===active?0:-1;
      tab.setAttribute("aria-selected",i===active);
    });
    const isCity=current===cityTab;
    grid.classList.toggle("city-grid",isCity);
    title.hidden=isCity;
    search.hidden=!isCity;
    const ids=isCity?matches():index===0?featured:current.items.map(([id])=>id);
    if(isCity)count.textContent=ids.length+" 款";
    const choices=fill(ids,"没找到对应的款式");
    if(!index){
      const looks=recommended();
      if(looks.childElementCount)choices.unshift(looks);
    }else if(!isCity)choices.push(tile(current,null));
    grid.replaceChildren(...choices);
    grid.setAttribute("aria-labelledby",garmentTabs[index].id);
    syncSelection(selected.get(current.id));
    positionKey=current.id+(editing?"-"+editing:"")+(isCity?"-"+input.value.trim():"");
    grid.scrollTop=positions.get(positionKey)||0;
  }
  function savedOutfit(look){
    const row=document.createElement("div");
    row.className="saved-row";
    const wearLook=button("saved-look","重新穿上"+look.name);
    wearLook.dataset.combination=outfitKey(look.ids);
    const group=caption("","outfit-pieces");
    group.append(...look.ids.map(image));
    wearLook.append(caption(look.name),group);
    wearLook.onclick=()=>wear(look.ids);
    const remove=button("forget-look","删除"+look.name);
    remove.append(icon("Trash"));
    remove.onclick=()=>{
      library.outfits=library.outfits.filter(o=>o!==look);
      library.write();
      showShelf("outfits");
    };
    row.append(wearLook,remove);
    return row;
  }
  function showShelf(id,focus=true){
    stopBrowsing();
    editing=null;
    shelf=id;
    mode(false);
    for(const btn of shelves.children)btn.setAttribute("aria-pressed",btn.dataset.shelf===shelf);
    title.textContent=library.persistent?"我的衣橱":"我的衣橱（仅本次）";
    grid.classList.remove("city-grid");
    grid.classList.toggle("outfit-grid",shelf==="outfits");
    grid.setAttribute("aria-label",sections[shelf]);
    grid.setAttribute("role","group");
    grid.removeAttribute("aria-labelledby");
    const content=shelf==="outfits"?library.outfits.map(savedOutfit):
      fill(library[shelf],shelf==="favorites"?"试穿单品后，点爱心收藏":"穿过的单品会出现在这里");
    if(!content.length)content.push(caption("保存一套搭配，下次可以直接穿上","city-empty"));
    grid.replaceChildren(...content);
    syncSelection();
    positionKey="shelf-"+shelf;
    grid.scrollTop=positions.get(positionKey)||0;
    if(focus)shelves.querySelector('[aria-pressed="true"]').focus({preventScroll:true});
  }
  function renderList(){
    const rows=slots.map((slot,i)=>{
      const item=items.get(selected.get(slot.id));
      const row=document.createElement("div");
      row.className="look-row";
      const change=button("look-choice");
      change.dataset.slot=slot.id;
      const thumb=caption("");
      thumb.className="mini-piece";
      thumb.append(item?image(item.id):icon(slot.icon));
      change.append(thumb,caption(slot.name),caption(item?.name||"选择"+slot.name),icon(item?"CaretRight":"Plus"));
      change.addEventListener("click",()=>{
        const dest=item?.city?cityIndex:categories.indexOf(slot);
        if(item?.city)input.value="";
        browse(dest,slot.id);
        if(item)grid.querySelector('[data-piece="'+item.id+'"]')?.scrollIntoView({block:"center"});
      });
      row.append(change);
      if(item){
        const lock=button("lock-piece");
        lock.dataset.slot=slot.id;
        const update=()=>{
          const fixed=locked.has(slot.id);
          lock.title=(fixed?"解锁":"锁定")+item.name+"，随机搭配时"+(fixed?"可替换":"保留");
          lock.setAttribute("aria-label",lock.title);
          lock.setAttribute("aria-pressed",fixed);
          lock.replaceChildren(icon(fixed?"LockSimple":"LockSimpleOpen"));
        };
        update();
        lock.onclick=()=>{
          if(locked.has(slot.id))locked.delete(slot.id);
          else locked.set(slot.id,item.id);
          update();syncSelection();
        };
        row.append(lock);
        const remove=button("remove-piece","移除"+item.name);
        remove.append(icon("X"));
        remove.addEventListener("click",()=>{
          selected.delete(slot.id);
          syncSelection();
          renderList();
          list.children[i].querySelector("button").focus({preventScroll:true});
        });
        row.append(remove);
      }
      return row;
    });
    list.replaceChildren(...rows);
  }
  function mode(summary){
    list.hidden=clear.hidden=!summary;
    back.hidden=!summary&&!shelf;
    cabinet.hidden=!!shelf;
    shelves.hidden=!shelf;
    panel.classList.toggle("browsing-library",!!shelf);
    search.hidden=summary||!!shelf||active!==cityIndex;
    title.hidden=!search.hidden;
    tabs.hidden=summary||!!shelf;
    grid.hidden=review.hidden=summary;
    save.hidden=!summary&&!shelf;
    shuffle.hidden=!!shelf;
    title.replaceChildren(...(summary?["搭配清单"]:[icon("CoatHanger"),"阿噗的衣橱"]));
    if(!shelf){
      grid.setAttribute("aria-labelledby",garmentTabs[active].id);
      grid.classList.remove("outfit-grid");
      grid.setAttribute("role","tabpanel");
      grid.removeAttribute("aria-label");
    }
    updateCurrent();
  }
  function showList(focusSlot){
    stopBrowsing();
    shelf="";
    editing=null;
    mode(true);
    renderList();
    if(focusSlot)list.querySelector('[data-slot="'+focusSlot+'"]').focus();
    else{
      list.scrollTop=0;
      if(document.activeElement!==shuffle)back.focus({preventScroll:true});
    }
  }
  function browse(index,fromList){
    stopBrowsing();
    shelf="";
    mode(false);
    editing=fromList||null;
    category(index);
    garmentTabs[index].focus({preventScroll:true});
    garmentTabs[index].scrollIntoView({block:"nearest",inline:"nearest"});
  }
  function setOpen(visible){
    panel.hidden=!visible;
    open.hidden=visible;
    document.body.classList.toggle("closet-closed",!visible);
    (visible?close:open).focus({preventScroll:true});
  }
  // The expression picker shares the rail but has its own panel and selection.
  const garmentTabs=categories.map(({id,name,icon:glyph},i)=>{
    const tab=button("closet-tab");
    tab.id="closet-tab-"+id;
    tab.setAttribute("role","tab");
    tab.setAttribute("aria-controls",grid.id);
    tab.append(icon(glyph),caption(name));
    tab.addEventListener("click",()=>browse(i));
    tabs.append(tab);
    return tab;
  });
  tabs.addEventListener("keydown",event=>{
    const rail=Array.from(tabs.children);
    const current=rail.indexOf(event.target), n=rail.length;
    if(current<0)return;
    const prev=(current+n-1)%n, nextIndex=(current+1)%n;
    const next={ArrowUp:prev,ArrowDown:nextIndex,ArrowLeft:prev,ArrowRight:nextIndex,Home:0,End:n-1}[event.key];
    if(next!==undefined){
      event.preventDefault();
      rail[next].click();
    }
  });
  input.addEventListener("input",()=>category(cityIndex));
  input.addEventListener("keydown",e=>{
    if(e.key!=="Escape")return;
    e.stopPropagation();
    e.preventDefault();
    if(input.value){input.value="";category(cityIndex);}
    else garmentTabs[cityIndex].focus();
  });
  review.append(icon("CaretRight"));
  back.append(icon("CaretLeft"));
  shuffle.prepend(icon("Shuffle"));
  clear.prepend(icon("ArrowCounterClockwise"));
  close.append(icon("X"));
  open.prepend(icon("CoatHanger"));
  close.addEventListener("click",()=>setOpen(false));
  open.addEventListener("click",()=>setOpen(true));
  review.addEventListener("click",()=>showList());
  back.addEventListener("click",()=>browse(active));
  clear.addEventListener("click",()=>{
    selected.clear();
    syncSelection();
    renderList();
    back.focus({preventScroll:true});
  });
  shuffle.addEventListener("click",()=>{
    const scope=active===cityIndex?matches():active===0&&Math.random()<.7?cityOrder:null;
    const next=coordinate(selected,locked,scope,slots,cityMap);
    wear([...next.values()]);
    showList();
  });
  document.addEventListener("keydown",event=>{
    if(event.key!=="Escape"||panel.hidden||panel.inert||event.defaultPrevented||
       document.body.classList.contains("photo-mode")||
       document.querySelector("dialog[open],#export-menu:not([hidden]),#export-job:not([hidden])"))return;
    if(!list.hidden||shelf)browse(active);
    else if(editing)showList(editing);
    else setOpen(false);
  });
  // An exact pattern link opens the same outfit as in the comparison book.
  // Browsing #city on its own still respects the user's saved combinations.
  function followLink(){
    const look=suggestions.find(s=>location.hash==="#look/"+s.key);
    if(look&&look.ids.every(id=>items.has(id))){
      if(panel.hidden)setOpen(true);
      selectOutfit(look.ids);
      ui("tab-featured").click();
      grid.scrollTop=0;
      return true;
    }
    // An accessory link keeps the user's outfit, pose and expression.
    if(location.hash==="#accessory"||location.hash.startsWith("#accessory/")){
      const id=location.hash.slice("#accessory/".length);
      const item=items.get(id);
      if(id&&(item?.slot!=="accessory"||item.city))return false;
      if(item)selected.set("accessory",id);
      if(panel.hidden)setOpen(true);
      ui("tab-accessory").click();
      if(item)requestAnimationFrame(()=>grid.querySelector('[data-piece="'+id+'"]')?.scrollIntoView({block:"center",inline:"nearest"}));
      return true;
    }
    // A hat fitting changes only the head slot, even on a dressed character.
    const head=/^#head(?:\/([a-zA-Z0-9-]+))?$/.exec(location.hash);
    if(head){
      const hat=items.get(head[1]);
      if(head[1]&&hat?.slot!=="head")return false;
      if(hat)selected.set("head",hat.id);
      if(panel.hidden)setOpen(true);
      ui("tab-head").click();
      if(hat)requestAnimationFrame(()=>grid.querySelector('[data-piece="'+hat.id+'"]')?.scrollIntoView({block:"center",inline:"nearest"}));
      return true;
    }
    if(location.hash==="#feet"||location.hash.startsWith("#feet/")){
      const id=location.hash.slice(6);
      if(id&&items.get(id)?.slot!=="feet")return false;
      if(id)selected.set("feet",id);
      if(panel.hidden)setOpen(true);
      ui("tab-feet").click();
      if(id)requestAnimationFrame(()=>grid.querySelector('[data-piece="'+id+'"]')?.scrollIntoView({block:"nearest"}));
      return true;
    }
    // Hand links change only the prop. Use the existing tab action so motion
    // and expression panels also close when following a link within the page.
    if(location.hash==="#hand"||location.hash.startsWith("#hand/")){
      const key=location.hash.slice(6);
      const prop=key&&(items.get("hand"+key)||items.get(key));
      if(key&&prop?.slot!=="hand")return false;
      if(prop)selected.set("hand",prop.id);
      if(panel.hidden)setOpen(true);
      ui("tab-hand").click();
      if(prop)requestAnimationFrame(()=>grid.querySelector('[data-piece="'+prop.id+'"]')?.scrollIntoView({block:"nearest"}));
      return true;
    }
    const code=/^#city\/(\d{1,3})$/.exec(location.hash)?.[1];
    const piece=code&&items.get("city"+code.padStart(3,"0"));
    if(!piece&&location.hash!=="#city")return false;
    if(piece){
      input.value="";
      selected.clear();
      selected.set(piece.slot,piece.id);
      library.remember([piece.id]);
    }
    if(panel.hidden)setOpen(true);
    shelf="";
    mode(false);
    editing=null;
    category(cityIndex);
    if(piece)requestAnimationFrame(()=>grid.querySelector('[data-piece="'+piece.id+'"]')?.scrollIntoView({block:"center",inline:"nearest"}));
    return true;
  }
  if(!followLink()){
    mode(false);
    category(items.get(selected.get("body"))?.city?cityIndex:0);
  }
  addEventListener("hashchange",followLink);
}
