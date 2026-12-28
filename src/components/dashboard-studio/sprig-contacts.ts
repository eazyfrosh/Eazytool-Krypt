export const contacts = [
  {name:"Mark Malone",tag:"$MarkJoan"},
  {name:"Alex Reed",tag:"$Alexsample"},
  {name:"Maya Lane",tag:"$Mayasample"},
];
export function findRecipients(text:string) {
  const query=text.trim().toLowerCase();
  const suggestions=contacts.filter(c=>(c.name+" "+c.tag).toLowerCase().includes(query));
  if(!/^\$?[a-z0-9_]{1,32}$/i.test(text.trim())) return {suggestions, exact:null};
  const tag="$"+text.trim().replace(/^\$/, "");
  const known=contacts.find(c=>c.tag.toLowerCase()===tag.toLowerCase());
  const exact=known ?? {name:tag,tag};
  return {suggestions:known ? suggestions : [...suggestions,exact], exact};
}
