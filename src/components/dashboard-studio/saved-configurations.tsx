"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Copy, Play, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { localStudioStorage as storage } from "@/services/dashboard-studio/storage";
import { useDashboardStudioStore } from "@/stores/dashboard-studio-store";
import { getDashboardTemplate } from "@/templates/dashboard-studio/registry";
import type { SavedConfiguration } from "@/templates/dashboard-studio/types";
import { Library, LibraryTitle, EmptyState } from "./library";
import { AppIcon } from "./template-card";
import s from "./library.module.css";

export function SavedConfigurations() {
  const [items,setItems] = useState<SavedConfiguration[]>([]);
  const [query,setQuery] = useState("");
  const router=useRouter();
  useEffect(()=>setItems(storage.listSaved()),[]);
  const matches=items.filter(item=>[item.name,getDashboardTemplate(item.templateId)?.name].join(" ").toLowerCase().includes(query.trim().toLowerCase()));

  function open(item:SavedConfiguration){
    storage.saveDraft(item.templateId,item.config);
    useDashboardStudioStore.setState({templateId:null,config:null,past:[],future:[],hydrated:false});
    router.push("/studio/"+item.templateId);
  }
  function duplicate(item:SavedConfiguration){
    const now=new Date().toISOString();
    if(!storage.saveNamed({...item,name:item.name.slice(0,55)+" copy",id:crypto.randomUUID(),createdAt:now,updatedAt:now}))
      return toast.error("Could not save this copy. Check browser storage or remove an old version.");
    setItems(storage.listSaved());
    toast.success("Simulation duplicated");
  }
  function remove(item:SavedConfiguration){
    if(!window.confirm("Delete “"+item.name+"” from this browser?")) return;
    storage.removeSaved(item.id);
    setItems(storage.listSaved());
  }
  return <Library active="/saved">
    <LibraryTitle title="My Simulations" query={query} setQuery={setQuery}/>
    <div className={s.saves}>{matches.map(item=>{
      const template=getDashboardTemplate(item.templateId);
      return <article key={item.id} className={s.saved}>
        {template && <AppIcon id={item.templateId}/>}
        <div><h2>{item.name}</h2><p>{template?.name ?? "Unavailable simulator"} · {new Date(item.updatedAt).toLocaleDateString()}</p></div>
        <button aria-label="Duplicate simulation" title="Duplicate" onClick={()=>duplicate(item)}><Copy/></button>
        <button aria-label="Delete simulation" title="Delete" onClick={()=>remove(item)}><Trash2/></button>
        {template && <button onClick={()=>open(item)}><Play/>Launch Simulator</button>}
      </article>;
    })}</div>
    {!matches.length && (items.length?<EmptyState title="No matches" clear={()=>setQuery("")}/>:<EmptyState title="No simulations saved on this browser"/>)}
  </Library>;
}
