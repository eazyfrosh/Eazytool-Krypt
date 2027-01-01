"use client";

import { useEffect, useState } from "react";
import { LayoutGrid, List } from "lucide-react";
import { TemplateCard } from "./template-card";
import { brands, EmptyState, Library, LibraryTitle } from "./library";
import { dashboardTemplates } from "@/templates/dashboard-studio/registry";
import { useDashboardPreferences } from "@/stores/dashboard-preferences-store";
import s from "./library.module.css";

export function CollectionClient({ favoritesOnly = false }: { favoritesOnly?: boolean }) {
  const [query, setQuery] = useState("");
  const [category,setCategory] = useState("All apps");
  const [list,setList] = useState(false);
  const {favorites,hydrate,hydrated} = useDashboardPreferences();
  useEffect(() => hydrate(), [hydrate]);
  const templates = dashboardTemplates.filter(template=>{
    const [,group] = brands[template.id];
    const haystack = [template.name,template.description,group,template.appName].join(" ").toLowerCase();
    return (!favoritesOnly || favorites.includes(template.id)) &&
      (category==="All apps" || group===category) && haystack.includes(query.trim().toLowerCase());
  });
  return <Library active={favoritesOnly?"/favorites":"/collection"}>
    <LibraryTitle title={favoritesOnly?"Favorites":"Simulator Collection"} query={query} setQuery={setQuery}/>
    <div className={s.filters}>
      <div>{["All apps","Payments","Banking","Crypto"].map(c=>
        <button key={c} aria-pressed={category===c} onClick={()=>setCategory(c)}>{c}</button>)}</div>
      <div className={s.views}>
        <button aria-label="Grid view" aria-pressed={!list} onClick={()=>setList(false)}><LayoutGrid/></button>
        <button aria-label="List view" aria-pressed={list} onClick={()=>setList(true)}><List/></button>
      </div>
    </div>
    {templates.length ? <section aria-label="Application Simulators" className={list?s.list:s.grid}>
      {templates.map((template,index)=><TemplateCard key={template.id} template={template} priority={!list && index===0}/>)}
    </section> : favoritesOnly && !hydrated ? null : favoritesOnly && !favorites.length ?
      <EmptyState title="No favorites yet"/> :
      <EmptyState title="No matching simulators" clear={()=>{setQuery("");setCategory("All apps");}}/>}
  </Library>;
}
