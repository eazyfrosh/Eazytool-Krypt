import { Pause, Play, RotateCcw } from "lucide-react";
import type { DashboardConfig } from "@/templates/dashboard-studio/types";
import { exercises, scenariosFor, simulate, type Scenario } from "@/templates/dashboard-studio/scenarios";
import s from "./studio.module.css";

type Props = {
  id:string; base:DashboardConfig; exercise:Scenario; step:number; target:number; running:boolean;
  onChoose:(value:Scenario)=>void; onStep:(value:number)=>void; onTarget:(value:number)=>void;
  onRun:()=>void; apply:()=>void;
};

export function ScenarioPanel({id,base,exercise,step,target,running,onChoose,onStep,onTarget,onRun,apply}:Props) {
  const frames=Array.from({length:13},(_,i)=>simulate(id,base,exercise,i,target));
  const {label,value}=frames[step];
  const low=Math.min(...frames.map(f=>f.value));
  const span=Math.max(...frames.map(f=>f.value))-low || 1;
  const y=(v:number)=>96-(v-low)*88/span;
  const points=frames.map((f,i)=>[i*25,y(f.value)].join(",")).join(" ");
  const money=(n:number)=>n.toLocaleString("en-US",{style:"currency",currency:base.currency,maximumFractionDigits:2});
  const financial=["budget","savings","spending"].includes(exercise);
  const delta=value-frames[0].value;
  return <aside className={s.scenario} aria-label="Scenario controls">
    <select aria-label="Choose scenario" value={exercise} onChange={e=>onChoose(e.target.value as Scenario)}>
      {scenariosFor(id).map(kind=><option key={kind} value={kind}>{exercises[kind][0]}</option>)}
    </select>
    <p>{exercises[exercise][1]}</p>
    {financial && <label>{exercise==="savings"?"Contribution goal":"Monthly budget"} ({base.currency})
      <input type="number" min={0.01} step={0.01} max={10000000} value={target||""} onChange={e=>{onTarget(Math.max(0,Math.min(10000000,Number(e.target.value))));if(running)onRun();}}/>
    </label>}
    <div className={s.readout}><span>{label} <b>{money(value)}</b></span>
      <span>{financial?exercise==="savings"?"To goal":"Remaining":"Change"} <b>{money(financial?target-delta:delta)}</b></span></div>
    <svg viewBox="-5 0 310 100" preserveAspectRatio="none" aria-label="Scenario trend" role="img">
      <path d="M0 20H300M0 50H300M0 80H300" stroke="#ffffff14"/>
      <polyline points={points} fill="none" stroke="#686378" strokeWidth="2"/>
      <polyline points={points.split(" ").slice(0,step+1).join(" ")} fill="none" stroke="#bd9bff" strokeWidth="3"/>
      {frames.map((frame,i)=><circle key={i} cx={i*25} cy={y(frame.value)} r={step===i?5:3} fill={i<=step?"#d7c2ff":"#908b9e"} onClick={()=>onStep(i)}/>)}
    </svg>
    <label>Step {step} / 12<input type="range" min="0" max="12" value={step} onChange={e=>onStep(Number(e.target.value))}/></label>
    <div className={s.run}>
      <button title="Restart" aria-label="Restart scenario" onClick={()=>onStep(0)}><RotateCcw/></button>
      <button disabled={financial && !target} onClick={onRun}>{running?<Pause/>:<Play/>}{running?"Pause":"Run"}</button>
      <button disabled={!step || running || (financial && !target)} onClick={apply}>Apply result</button>
    </div>
    <small>Temporary until applied. Leaving Scenario discards the exercise.</small>
  </aside>;
}
