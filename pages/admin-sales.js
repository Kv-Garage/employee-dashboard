import { useEffect, useState } from "react";
import Layout from "../components/Layout";
import { supabase } from "../lib/supabase";

export default function AdminSales(){

const [sales,setSales] = useState([]);
const [filter,setFilter] = useState("pending");

const [stats,setStats] = useState({
pending:0,
approved:0,
revenue:0
});

useEffect(()=>{
loadSales();
},[]);

const loadSales = async () => {

const { data } = await supabase
.from("sales")
.select("*")
.order("created_at",{ascending:false});

setSales(data || []);

const pending = data.filter(s=>s.status==="pending").length;
const approved = data.filter(s=>s.status==="approved");
const revenue = approved.reduce((sum,s)=>sum + Number(s.amount),0);

setStats({
pending,
approved:approved.length,
revenue
});

};

const approveSale = async (id) => {

await supabase
.from("sales")
.update({status:"approved"})
.eq("id",id);

loadSales();

};

const rejectSale = async (id) => {

await supabase
.from("sales")
.update({status:"rejected"})
.eq("id",id);

loadSales();

};

const filteredSales = sales.filter(s => filter==="all" ? true : s.status===filter);

return(

<Layout>

<h1 style={{marginBottom:30}}>Sales Approval Center</h1>

{/* STATS */}

<div style={{
display:"grid",
gridTemplateColumns:"repeat(3,1fr)",
gap:20,
marginBottom:30
}}>

<div style={card}>
<h3>Pending</h3>
<p style={big}>{stats.pending}</p>
</div>

<div style={card}>
<h3>Approved Sales</h3>
<p style={big}>{stats.approved}</p>
</div>

<div style={card}>
<h3>Total Revenue</h3>
<p style={big}>${stats.revenue}</p>
</div>

</div>


{/* FILTERS */}

<div style={{display:"flex",gap:10,marginBottom:20}}>

<button onClick={()=>setFilter("pending")} style={filterBtn(filter==="pending")}>Pending</button>

<button onClick={()=>setFilter("approved")} style={filterBtn(filter==="approved")}>Approved</button>

<button onClick={()=>setFilter("rejected")} style={filterBtn(filter==="rejected")}>Rejected</button>

<button onClick={()=>setFilter("all")} style={filterBtn(filter==="all")}>All</button>

</div>


{/* SALES TABLE */}

<div style={{
background:"#121212",
border:"1px solid #1f1f1f",
borderRadius:10,
overflow:"hidden"
}}>

<table style={{width:"100%",borderCollapse:"collapse"}}>

<thead style={{background:"#1a1a1a"}}>

<tr>

<th style={th}>Client</th>
<th style={th}>Employee</th>
<th style={th}>Amount</th>
<th style={th}>Date</th>
<th style={th}>Status</th>
<th style={th}>Action</th>

</tr>

</thead>

<tbody>

{filteredSales.map(sale => (

<tr key={sale.id} style={{borderTop:"1px solid #1f1f1f"}}>

<td style={td}>{sale.client}</td>

<td style={td}>{sale.user_email}</td>

<td style={td}>${sale.amount}</td>

<td style={td}>
{new Date(sale.created_at).toLocaleDateString()}
</td>

<td style={td}>
<span style={statusBadge(sale.status)}>
{sale.status}
</span>
</td>

<td style={td}>

{sale.status === "pending" && (

<div style={{display:"flex",gap:8}}>

<button
onClick={()=>approveSale(sale.id)}
style={approveBtn}
>
Approve
</button>

<button
onClick={()=>rejectSale(sale.id)}
style={rejectBtn}
>
Reject
</button>

</div>

)}

</td>

</tr>

))}

</tbody>

</table>

</div>

</Layout>

);
}

/* ---------- STYLES ---------- */

const card={
background:"#121212",
padding:20,
borderRadius:10,
border:"1px solid #1f1f1f"
}

const big={
fontSize:28,
fontWeight:700
}

const th={
textAlign:"left",
padding:14,
fontSize:14,
color:"#aaa"
}

const td={
padding:14
}

const approveBtn={
background:"#2ecc71",
border:"none",
padding:"8px 14px",
borderRadius:6,
color:"white",
cursor:"pointer"
}

const rejectBtn={
background:"#e74c3c",
border:"none",
padding:"8px 14px",
borderRadius:6,
color:"white",
cursor:"pointer"
}

const filterBtn=(active)=>({
padding:"8px 16px",
background:active ? "#2ecc71" : "#1f1f1f",
border:"none",
borderRadius:6,
color:"white",
cursor:"pointer"
})

const statusBadge=(status)=>({

padding:"4px 10px",
borderRadius:20,
fontSize:12,
background:
status==="approved" ? "#2ecc71" :
status==="rejected" ? "#e74c3c" :
"#f39c12",

color:"white"

})