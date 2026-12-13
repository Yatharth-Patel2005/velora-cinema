// Vercel static demo only. IndexedDB serializes read/write transactions across tabs.
const api=(action,{list=[],details,ref}={})=>new Promise((resolve,reject)=>{
 const open=indexedDB.open('velora-booking',1)
 open.onupgradeneeded=()=>open.result.createObjectStore('inventory')
 open.onerror=()=>reject(open.error)
 open.onsuccess=()=>{
  const db=open.result,tx=db.transaction('inventory','readwrite'),store=tx.objectStore('inventory'),req=store.get('data')
  let response
  tx.oncomplete=()=>{db.close();resolve(response)}
  tx.onabort=()=>{db.close();reject(new Error('Hold expired. Select seats again.'))}
  req.onsuccess=()=>{
   const now=Date.now(),expires=now+300000
   let {rows,orders}=req.result||{rows:[],orders:[]}
   rows=rows.filter(r=>r.sold||r.expires>now)
   if(action==='hold'){
    if(list.length>10||list.some(id=>rows.some(r=>r.id===show+'|'+id&&r.sold)))return tx.abort()
    rows=rows.filter(r=>r.show!==show||r.sold)
    list.forEach(id=>rows.push({id:show+'|'+id,show,expires,mine:true}))
   }
   if(action==='buy'){
    if(!list.length||list.some(id=>!rows.some(r=>r.id===show+'|'+id&&!r.sold)))return tx.abort()
    const ticket=crypto.randomUUID().slice(0,8).toUpperCase()
    rows.forEach(r=>{if(!r.sold&&r.show===show&&list.includes(r.id.split('|').pop()))Object.assign(r,{ticket,sold:true})})
    orders.unshift({ticket,details:JSON.stringify(details)})
    response={ticket}
   }
   if(action==='cancel'){orders=orders.filter(o=>o.ticket!==ref);rows=rows.filter(r=>r.ticket!==ref)}
   store.put({rows,orders},'data')
   response??={orders,rows:rows.filter(r=>r.show===show)}
  }
 }
})
