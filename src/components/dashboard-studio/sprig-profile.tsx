import { useState } from "react";
import { Camera, ChevronDown, ChevronRight, Landmark, Link2, Pencil, Shield, UsersRound, Plus, QrCode, Share, Star, UserRound, X } from "lucide-react";
import { contacts } from "./sprig-pay";
import s from "./sprig-profile.module.css";

export type AccountState = {name?:string; photo?:string; favorites?:string[]; linked?:boolean; app?:boolean; privateMode?:boolean; family?:boolean; handle?:string};
type Props = {
  name:string;
  reward:string;
  account:AccountState;
  update:(next:AccountState)=>void;
  onClose:()=>void;
  editName?:()=>void;
};
const settings = [
  ["Personal",UserRound],["Linked banks",Landmark],["Linked apps & businesses",Link2],
  ["Security & privacy",Shield],["Favorites",Star],["Family",UsersRound]
] as const;

export function SprigProfile({name,reward,account,update,onClose,editName}:Props) {
  const [panel,setPanel]=useState("");
  const [draft,setDraft]=useState(name);
  const [message,setMessage]=useState("");
  const tag=account.handle || (name==="Bryce Murphy" ? "$M1ni86" : "$"+name.replace(/[\s$]+/g,""));
  const [handle,setHandle]=useState(tag.slice(1));
  const favorites=account.favorites ?? [];

  function open(title:string) {
    setMessage("");
    setDraft(name);
    setHandle(tag.slice(1));
    setPanel(title);
  }
  function edit() {
    if(editName) editName();
    else open("Edit profile");
  }
  const close=()=>panel ? open("") : onClose();
  return <div className={s.screen} onKeyDown={e=>{if(e.key==="Escape")close()}}>
    <header>
      <button aria-label="Close" onClick={close}><X strokeWidth={3}/></button>
      {panel ? <h1>{panel}</h1> : <>
        <button aria-label="Profile code" onClick={()=>open("Profile code")}><QrCode strokeWidth={2.7}/></button>
        <button aria-label="Share profile" onClick={()=>open("Share profile")}><Share strokeWidth={2.7}/></button>
      </>}
    </header>
    {!panel ? <>
      <button className={s.avatar} aria-label="Edit photo" onClick={()=>open("Profile photo")}
        style={account.photo?{backgroundImage:"url("+account.photo+")"}:undefined}>
        <i><Camera fill="currentColor" stroke="#1b1b1b"/></i>
      </button>
      <h1 className={s.name}><button onClick={edit}>{name}</button></h1>
      <button className={s.tag} onClick={()=>open("Profile handle")}>{tag}<ChevronDown/></button>
      <button className={s.row} aria-label="Edit profile" onClick={edit}>
        <i><Pencil/></i><span>Edit profile<small>Update your profile info</small></span><ChevronRight/>
      </button>
      <button className={s.row} aria-label="Invite friends" onClick={()=>open("Invite friends")}>
        <i className={s.plus}><Plus/></i><span>Invite friends<small>Get {reward}</small></span><ChevronRight/>
      </button>
      <h2>Account &amp; settings</h2>
      {settings.map(([title,Icon])=><button key={title} className={s.setting} onClick={()=>open(title)}>
        <Icon/>{title}<ChevronRight/>
      </button>)}
    </> : <section key={panel} className={s.panel}>
      {panel==="Profile handle" ? <form onSubmit={e=>{
        e.preventDefault();
        if(!/^[a-z0-9_]{1,32}$/i.test(handle))return setMessage("Use 1–32 letters, digits or underscores.");
        update({...account,handle:"$"+handle});open("");
      }}>
        <label>Practice handle<input autoFocus value={handle} maxLength={32} onChange={e=>setHandle(e.target.value.replace(/^\$/, ""))}/></label>
        <p>Changes apply to this practice session.</p><button>Save</button>
      </form> : panel==="Linked apps & businesses" ? <>
        <p>{account.app?"Pico Circle linked":"No apps linked"}</p>
        <button onClick={()=>update({...account,app:!account.app})}>{account.app?"Unlink":"Link"} Pico Circle</button>
      </> : panel==="Security & privacy" ? <>
        <p>Hide your handle in the practice sharing preview.</p>
        <button aria-pressed={!!account.privateMode} onClick={()=>update({...account,privateMode:!account.privateMode})}>Private profile · {account.privateMode?"On":"Off"}</button>
      </> : panel==="Family" ? <>
        <p>{account.family?"Maya Lane · Practice family member":"No family members added"}</p>
        <button onClick={()=>update({...account,family:!account.family})}>{account.family?"Remove":"Add"} Maya Lane</button>
      </> : panel==="Share profile" && account.privateMode ? <p>Your profile is private. Change this in Security &amp; privacy.</p> :
      panel==="Edit profile" ? <form onSubmit={e=>{
        e.preventDefault();
        if(!draft.trim().replace(/\$/g,"").trim())return setMessage("Enter a profile name.");
        update({...account,name:draft.trim()});open("");
      }}>
        <label>Profile name<input autoFocus required maxLength={40} value={draft} onChange={e=>setDraft(e.target.value)}/></label>
        <p>Changes apply to this practice session.</p><button>Save</button>
      </form> : panel==="Profile photo" ? <>
        <label>Choose a photo for this session<input type="file" accept="image/png,image/jpeg,image/webp" onChange={e=>{
          const file=e.target.files?.[0];
          if(!file)return;
          if(!/^image\/(jpeg|png|webp)$/.test(file.type)||file.size>5000000)return setMessage("Choose a JPG, PNG or WebP up to 5 MB.");
          const reader=new FileReader();
          reader.onload=()=>{update({...account,photo:String(reader.result)});open("")};
          reader.onerror=()=>setMessage("Could not read that photo.");
          reader.readAsDataURL(file);
        }}/></label>
        {account.photo && <button onClick={()=>{update({...account,photo:undefined});open("")}}>Remove photo</button>}
      </> : panel==="Favorites" ? contacts.map(c=><button key={c.tag} aria-pressed={favorites.includes(c.tag)} onClick={()=>update({...account,favorites:favorites.includes(c.tag)?favorites.filter(t=>t!==c.tag):[...favorites,c.tag]})}>
        {c.name}<Star size={18} fill={favorites.includes(c.tag)?"currentColor":"none"}/>
      </button>) : panel==="Linked banks" ? <>
        <p>{account.linked?"Practice Bank •• 1247":"No banks linked"}</p>
        <button onClick={()=>update({...account,linked:!account.linked})}>{account.linked?"Unlink":"Link practice bank"}</button>
      </> : <>
        {panel==="Profile code" && <QrCode size={92}/>}
        <strong>{name}</strong><p>{tag}</p>
        {panel==="Personal" ? <button onClick={edit}>Edit profile</button> : <>
          {panel==="Invite friends" && <p>Practice invitation only. No reward will be issued.</p>}
          <button onClick={async()=>{
            try {await navigator.clipboard.writeText("SprigPay simulation · "+tag);setMessage("Practice handle copied.")}
            catch {setMessage("Select the handle above to copy it.")}
          }}>Copy practice handle</button>
        </>}
      </>}
      <p role="status">{message}</p>
    </section>}
  </div>;
}
