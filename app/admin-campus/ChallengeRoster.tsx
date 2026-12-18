"use client";
import { FormEvent, useEffect, useState } from "react";

const endpoint = "/mpa/transmuta/pulsus-fractum/agora/desafios-atrevidos/jugar/grupo";
const avatars = ["Atrevia", "Stray", "Parche", "Dima", "Olas", "Tufito"];
type Player = {id:string;name:string;avatar:number;day:number;inactive:boolean;done:boolean};
type Data = {capacity:number;active:number;maxCapacity:number;players:Player[];requests:{id:string;name:string;requestedAt:number}[]};
type Action = {kind:"add-seats";count:number}|{kind:"edit-player";id:string;name:string;avatar:number;day:number}|{kind:"set-active";id:string;active:boolean}|{kind:"dismiss-request";id:string}|{kind:"delete-player";id:string};

export default function ChallengeRoster(){
  const [data,setData]=useState<Data|null>(null);
  const [busy,setBusy]=useState(false);
  const [note,setNote]=useState("");
  const [count,setCount]=useState("1");
  useEffect(()=>{
    if(window.location.hash!=="#registro-reto")return;
    const frame=requestAnimationFrame(()=>document.getElementById("registro-reto")?.scrollIntoView({block:"start"}));
    return ()=>cancelAnimationFrame(frame);
  },[]);
  useEffect(()=>{
    const ctrl=new AbortController();
    fetch(endpoint+"?admin=1",{cache:"no-store",signal:ctrl.signal})
      .then(async response=>{if(!response.ok)throw new Error();return response.json() as Promise<Data>})
      .then(setData).catch(()=>{if(!ctrl.signal.aborted)setNote("No se pudo cargar el registro del reto.");});
    return ()=>ctrl.abort();
  },[]);
  async function mutate(action:Action){
    setBusy(true);setNote("");
    try{
      const response=await fetch(endpoint+"?admin=1",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(action)});
      const result=await response.json();
      if(!response.ok){
        setNote(result.error==="capacity"?"No hay lugar para reactivar: primero sumá un cupo.":result.error==="invalid-seats"?"La cantidad de cupos no es válida.":"No se pudo guardar. Volvé a intentar.");
        return;
      }
      setData(result);setNote(action.kind==="delete-player"?"Ficha borrada.":"Registro actualizado.");
    }catch{setNote("No se pudo guardar. Volvé a intentar.");}
    finally{setBusy(false);}
  }
  const add=(event:FormEvent<HTMLFormElement>)=>{event.preventDefault();void mutate({kind:"add-seats",count:Number(count)});};
  return <section id="registro-reto" aria-label="Registro del reto" className="campus-admin-toolbar" style={{display:"grid",gap:12}}>
    <div><span>Magia para Atrevidos</span><b>Registro del reto · Un día del otro lado</b>
      <small>{data ? data.active+" de "+data.capacity+" cupos ocupados" : note ? "Registro no disponible" : "Consultando cupos…"}</small>
      {note&&<small role="status">{note}</small>}
    </div>
    <div style={{display:"flex",gap:12,flexWrap:"wrap"}}>
      <a className="campus-preview-link" href={endpoint+"?export=csv"} download>Descargar registro CSV</a>
      {data&&<form onSubmit={add} style={{display:"flex",gap:8,alignItems:"end",flexWrap:"wrap"}}>
        <label>Cupos nuevos <input type="number" min="1" max={data.maxCapacity-data.capacity} value={count} onChange={event=>setCount(event.target.value)} disabled={busy||data.capacity>=data.maxCapacity} required /></label>
        <button disabled={busy||data.capacity>=data.maxCapacity}>Agregar cupos</button>
      </form>}
    </div>
    {data&&<details open>
      <summary>Fichas ({data.players.length})</summary>
      {data.players.length===0&&<p>Todavía no hay fichas.</p>}
      {data.players.map(p=><form key={p.id+":"+p.name+":"+p.avatar+":"+p.day} onSubmit={event=>{
        event.preventDefault();
        const values=new FormData(event.currentTarget);
        void mutate({kind:"edit-player",id:p.id,name:String(values.get("alias")||""),avatar:Number(values.get("avatar")),day:Number(values.get("day"))});
      }} style={{display:"flex",alignItems:"end",flexWrap:"wrap",gap:8,padding:"8px 0"}}>
        <label>Apodo <input name="alias" defaultValue={p.name} maxLength={20} required disabled={busy}/></label>
        <label>Personaje <select name="avatar" defaultValue={p.avatar} disabled={busy}>{avatars.map((name,i)=><option value={i} key={name}>{name}</option>)}</select></label>
        <label>Casilla <input name="day" type="number" min={0} max={27} step={1} defaultValue={p.day} required disabled={busy} style={{width:"4.5em"}}/></label>
        <small>{p.inactive?"Pausada":p.done?"Terminó":"Día "+p.day}</small>
        <button disabled={busy}>Guardar ficha</button>
        <button type="button" disabled={busy} onClick={()=>void mutate({kind:"set-active",id:p.id,active:p.inactive})}>{p.inactive?"Reactivar":"Pausar"}</button>
        <button type="button" disabled={busy} onClick={()=>{if(window.confirm("¿Borrar la ficha "+p.name+"? Deja de verse en el juego para todos. Queda una copia guardada como registro."))void mutate({kind:"delete-player",id:p.id});}}>Borrar</button>
      </form>)}
    </details>}
    {data&&<details open className="campus-roster-requests">
      <summary>Solicitudes de acceso ({data.requests.length})</summary>
      {data.requests.length===0&&<p>No hay solicitudes pendientes.</p>}
      <p>Cuando se llenan los cupos y alguien toca <strong>Pedir un lugar</strong>, su apodo y la fecha aparecen acá. No hay aviso automático. Si agregás un cupo, avisale para que vuelva a registrarse.</p>
      <ul>{data.requests.map(request=><li key={request.id} style={{padding:"6px 0"}}>
        {request.name} · {new Date(request.requestedAt).toLocaleDateString("es-AR",{timeZone:"America/Argentina/Buenos_Aires"})}{" "}
        <button type="button" disabled={busy} onClick={()=>void mutate({kind:"dismiss-request",id:request.id})}>Quitar solicitud</button>
      </li>)}</ul>
    </details>}
  </section>;
}
