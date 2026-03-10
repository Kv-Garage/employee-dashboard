import { useEffect, useState } from "react";
import Layout from "../components/Layout";
import { supabase } from "../lib/supabase";

import {
BarChart,
Bar,
XAxis,
YAxis,
Tooltip,
ResponsiveContainer,
CartesianGrid,
PieChart,
Pie,
Cell
} from "recharts";

export default function AdminOutreach(){

const [logs,setLogs] = useState([]);
const [employeeChart,setEmployeeChart] = useState([]);
const [statusChart,setStatusChart] = useState([]);
const [search,setSearch] = useState("");

const [stats,setStats] = useState({
outreach:0,
businesses:0,
employees:0
});

useEffect(()=>{
loadOutreach();
},[]);

const loadOutreach = async () => {

const { data } = await supabase
.from("outreach_logs")
.select("*");

setLogs(data || []);

/* EMPLOYEE CHART */

let employeeMap = {};
let statusMap = {};
let businessSet = new Set();

data?.forEach(o=>{

businessSet.add(o.business);

/* employee counts */

if(!employeeMap[o.user_email]){
employeeMap[o.user_email] = 0;
}

employeeMap[o.user_email]++;

/* status counts */

if(!statusMap[o.status]){
statusMap[o.status] = 0;
}

statusMap[o.status]++;

});

const empChart = Object.keys(employeeMap).map(e=>({
employee:e,
outreach:employeeMap[e]
}));

const statChart = Object.keys(statusMap).map(s=>({
status:s,
value:statusMap[s]
}));

setEmployeeChart(empChart);
setStatusChart(statChart);

setStats({
outreach:data.length,
businesses:businessSet.size,
employees:Object.keys(employeeMap).length
});

};

const filteredLogs = logs.filter(log =>
log.business?.toLowerCase().includes(search.toLowerCase()) ||
log.user_email?.toLowerCase().includes(search.toLowerCase())
);

return(

<Layout>

<h1 style={{marginBottom:30}}>Outreach Analytics</h1>

{/* KPI CARDS */}

<div style={{
display:"grid",
gridTemplateColumns:"repeat(3,1fr)",
gap:20,
marginBottom:40
}}>

<Card title="Total Outreach" value={stats.outreach} />

<Card title="Businesses Contacted" value={stats.businesses} />

<Card title="Active Employees" value={stats.employees} />

</div>


{/* CHARTS */}

<div style={{
display:"grid",
gridTemplateColumns:"1fr 1fr",
gap:30,
marginBottom:40
}}>

{/* EMPLOYEE OUTREACH */}

<div style={panel}>

<h2 style={{marginBottom:20}}>Outreach by Employee</h2>

<ResponsiveContainer width="100%" height={300}>

<BarChart data={employeeChart}>

<CartesianGrid stroke="#1f1f1f"/>

<XAxis dataKey="employee" stroke="#aaa"/>

<YAxis stroke="#aaa"/>

<Tooltip/>

<Bar dataKey="outreach" fill="#2ecc71"/>

</BarChart>

</ResponsiveContainer>

</div>


{/* STATUS BREAKDOWN */}

<div style={panel}>

<h2 style={{marginBottom:20}}>Lead Status Distribution</h2>

<ResponsiveContainer width="100%" height={300}>

<PieChart>

<Pie
data={statusChart}
dataKey="value"
nameKey="status"
outerRadius={110}
label
>

{statusChart.map((entry,i)=>(
<Cell
key={i}
fill={colors[i % colors.length]}
/>
))}

</Pie>

<Tooltip/>

</PieChart>

</ResponsiveContainer>

</div>

</div>


{/* SEARCH */}

<input
placeholder="Search business or employee..."
value={search}
onChange={(e)=>setSearch(e.target.value)}
style={{
width:"100%",
padding:12,
borderRadius:8,
border:"1px solid #1f1f1f",
background:"#121212",
color:"white",
marginBottom:20
}}
/>


{/* OUTREACH LOG TABLE */}

<div style={panel}>

<h2 style={{marginBottom:20}}>Outreach Activity</h2>

<table style={{width:"100%",borderCollapse:"collapse"}}>

<thead style={{background:"#1a1a1a"}}>

<tr>

<th style={th}>Employee</th>
<th style={th}>Business</th>
<th style={th}>Contact</th>
<th style={th}>Status</th>
<th style={th}>Notes</th>

</tr>

</thead>

<tbody>

{filteredLogs.map(log=>(

<tr key={log.id} style={{borderTop:"1px solid #1f1f1f"}}>

<td style={td}>{log.user_email}</td>

<td style={td}>{log.business}</td>

<td style={td}>{log.contact}</td>

<td style={td}>
<span style={statusBadge(log.status)}>
{log.status}
</span>
</td>

<td style={td}>{log.notes}</td>

</tr>

))}

</tbody>

</table>

</div>

</Layout>

);

}

/* COMPONENTS */

function Card({title,value}){

return(

<div style={panel}>

<h4 style={{color:"#aaa"}}>{title}</h4>

<p style={{
fontSize:28,
fontWeight:700,
marginTop:10
}}>
{value}
</p>

</div>

);

}

/* STYLES */

const panel={
background:"#121212",
padding:25,
borderRadius:10,
border:"1px solid #1f1f1f"
};

const th={
textAlign:"left",
padding:14,
fontSize:14,
color:"#aaa"
};

const td={
padding:14
};

const colors=[
"#2ecc71",
"#3498db",
"#f39c12",
"#e74c3c",
"#9b59b6"
];

const statusBadge=(status)=>({

background:
status==="interested" ? "#2ecc71" :
status==="contacted" ? "#3498db" :
status==="new" ? "#f39c12" :
"#555",

padding:"4px 10px",
borderRadius:20

});