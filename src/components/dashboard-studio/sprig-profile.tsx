import { useState } from "react";
import { Building, Camera, ChevronRight, CircleDashed, Link2, Plus, QrCode, Share, Star, UserRound, X } from "lucide-react";
import { contacts } from "./sprig-pay";
import s from "./sprig-profile.module.css";

export type AccountState = {name?:string; photo?:string; favorites?:string[]; linked?:boolean};
type Props = {
  name:string;
  reward:string;
  account:AccountState;
  update:(next:AccountState)=>void;
  onClose:()=>void;
  editName?:()=>void;
};
const settings = [["Personal",UserRound],["Favorites",Star],["Linked Banks",Link2]] as const;

export function SprigProfile({name,reward,account,update,onClose,editName}:Props) {
  const [panel,setPanel]=useState("");
  const [draft,setDraft]=useState(name);
  const [message,setMessage]=useState("");
  const tag="$"+name.replace(/[\s$]+/g,"");
  const favorites=account.favorites ?? [];
  const photoTitle=account.photo?"Change profile photo":"Add a profile photo";
  function open(title:string) {
    setMessage("");
    setDraft(name);
    setPanel(title);
  }
  function edit() {
    if(editName) editName();
    else open("Edit Profile");
  }
  const close=()=>panel ? open("") : onClose();
  return <div className={s.screen} onKeyDown={e=>{if(e.key==="Escape")close()}}>
    <header><h1>{panel || "Your Account"}</h1><button aria-label="Close" onClick={close}><X strokeWidth={3}/></button></header>
    {!panel ? <>
      <section className={s.card}>
        <div className={s.identity}>
          <button aria-label="Profile code" onClick={()=>open("Profile code")}><QrCode strokeWidth={2.6}/></button>
          <button aria-label="Share profile" onClick={()=>open("Share profile")}><Share strokeWidth={2.8}/></button>
          <button className={s.avatar} aria-label="Edit photo" onClick={()=>open("Profile photo")} style={account.photo?{backgroundImage:"url("+account.photo+")"}:undefined}>
            {!account.photo && Array.from(name)[0]?.toUpperCase()}<i><Camera size={13} fill="white" stroke="#00d54b"/></i>
          </button>
          <button onClick={edit} className={s.name}><span>{name}</span><Building size={20} strokeWidth={3}/></button>
          <p>{tag}</p>
          <button className={s.edit} onClick={edit}>Edit Profile</button>
        </div>
        <button className={s.row} onClick={()=>open("Profile photo")}>
          <i><CircleDashed size={38} strokeWidth={2.2}/><Camera size={18} fill="currentColor" stroke="white"/></i>
          <span>{photoTitle}<small>Help people find you</small></span><ChevronRight/>
        </button>
      </section>
      <button className={s.card+" "+s.row} onClick={()=>open("Invite customers")}>
        <i className={s.plus}><Plus size={22} strokeWidth={3}/></i>
        <span>Invite customers<small>Get {reward}</small></span><ChevronRight/>
      </button>
      <h2>Account &amp; settings</h2>
      {settings.map(([title,Icon])=><button key={title} className={s.setting} onClick={()=>open(title)}>
        <Icon style={title==="Linked Banks"?{transform:"rotate(-45deg)"}:undefined} size={21} fill={title==="Linked Banks"?"none":"#343434"} strokeWidth={title==="Linked Banks"?3.5:1.6}/>{title}<ChevronRight/>
      </button>)}
    </> : <section className={s.card+" "+s.panel}>
      {panel==="Edit Profile" ? <form onSubmit={e=>{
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
      </button>) : panel==="Linked Banks" ? <>
        <p>{account.linked?"Practice Bank •• 1247":"No banks linked"}</p>
        <button onClick={()=>update({...account,linked:!account.linked})}>{account.linked?"Unlink":"Link practice bank"}</button>
      </> : <>
        {panel==="Profile code" && <QrCode size={92}/>}
        <strong>{name}</strong><p>{tag}</p>
        {panel==="Personal" ? <button onClick={edit}>Edit Profile</button> : <>
          {panel==="Invite customers" && <p>Practice invitation only. No reward will be issued.</p>}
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
