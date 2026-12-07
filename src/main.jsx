import React, {useState} from 'react';
import {createRoot} from 'react-dom/client';
import readXlsxFile from 'read-excel-file';
import Papa from 'papaparse';
import './style.css';
function App(){
 const [contacts,setContacts]=useState([]),[message,setMessage]=useState(''),[error,setError]=useState(''),[fileName,setFileName]=useState('');
 async function load(file){
  if(!file)return;
  setError('');setContacts([]);setFileName('');
  try{
   if(file.size>5000000)throw Error('File must be under 5 MB.');
   let rows;
   if(file.name.toLowerCase().endsWith('.xlsx'))rows=await readXlsxFile(file);
   else if(file.name.toLowerCase().endsWith('.csv')){const parsed=Papa.parse(await file.text(),{skipEmptyLines:true});if(parsed.errors.length)throw Error('Invalid CSV');rows=parsed.data;}
   else throw Error('Choose CSV or XLSX.');
   const [header,...body]=rows;
   const cols=header.map(v=>String(v).trim().toLowerCase());
   if(!['name','phone','consent'].every(v=>cols.includes(v)))throw Error('Required columns: name, phone, consent.');
   const map=new Map();
   for(const row of body){
    const raw=String(row[cols.indexOf('phone')]??'').replace(/[\s()+-]/g,'');
    const phone=/^[6-9]\d{9}$/.test(raw)?'91'+raw:raw;
    if(!/^91[6-9]\d{9}$/.test(phone))continue;
    const consent=String(row[cols.indexOf('consent')]??'').trim().toLowerCase()==='yes';
    const old=map.get(phone);
    map.set(phone,{phone,name:String(row[cols.indexOf('name')]??'').trim(),consent:consent&&(!old||old.consent)});
   }
   setContacts([...map.values()]);setFileName(file.name);
  }catch(e){setError(e.message||'Import failed');}
 }
 const eligible=contacts.filter(c=>c.consent);
 return <><header><div className="brand">P</div><div><strong>Prakshal</strong><small>Student communication</small></div><span className="status">Sender not connected</span></header><main><p className="eyebrow">ADMISSIONS WORKSPACE</p><h1>Bulk Sender</h1><p className="muted">Prepare student updates and review permission before sending.</p><div className="stats">{[['Imported',contacts.length],['Opted in',eligible.length],['Not eligible',contacts.length-eligible.length]].map(([label,value])=><article key={label}><small>{label}</small><b>{value}</b></article>)}</div><div className="layout"><section><h2>Contact list</h2><label className="upload">Import Excel or CSV<input type="file" accept=".csv,.xlsx" onChange={e=>load(e.target.files[0])}/></label><p className="muted">Columns: name, phone, consent. Only documented opt-ins should be marked yes.</p>{fileName&&<p>{fileName}</p>}{error&&<p role="alert">{error}</p>}<button onClick={()=>{setContacts([]);setFileName('');setError('')}}>Clear contacts</button><div className="table"><table><thead><tr><th>Name</th><th>Phone</th><th>Consent</th></tr></thead><tbody>{contacts.map(c=><tr key={c.phone}><td>{c.name}</td><td>+{c.phone}</td><td>{c.consent?'Opted in':'Excluded'}</td></tr>)}</tbody></table></div></section><section><h2>Compose update</h2><textarea value={message} onChange={e=>setMessage(e.target.value)} placeholder="Write your student update..." maxLength={4096}/><small>{message.length}/4096</small><h3>Message preview</h3><div className="preview">{message||'Your message appears here.'}</div><p className="muted">This is a local preparation dashboard. No WhatsApp account is connected. Promotional campaigns require opt-in and approved templates.</p><button className="primary" disabled>Sending unavailable</button></section></div></main></>;
}
createRoot(document.getElementById('root')).render(<App/>);