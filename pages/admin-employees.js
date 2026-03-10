import { useEffect, useState } from "react";
import Layout from "../components/Layout";
import { supabase } from "../lib/supabase";

export default function AdminEmployees(){

const [employees,setEmployees] = useState([]);
const [stats,setStats] = useState({
revenue:0,
sales:0,
outreach:0,
employees:0
});

useEffect(()=>{
loadEmployees();
},[]);

const loadEmployees = async () => {

const { data:sales } = await supabase
.from("sales")
.select("*")
.eq("status","approved");

const { data:outreach } = await supabase
.from("outreach_logs")
.select("*");

let employeeMap = {};

sales?.forEach(s=>{

if(!employeeMap[s.user_email]){
employeeMap[s.user_email] = {
email:s.user_email,
revenue:0,
sales:0,
outreach:0
};
}

employeeMap[s.user_email].revenue += Number(s.amount);
employeeMap[s.user_email].sales += 1;

});

outreach?.forEach(o=>{

if(!employeeMap[o.user_email]){
employeeMap[o.user_email] = {
email:o.user_email,
revenue:0,
sales:0,
outreach:0
};
}

employeeMap[o.user_email].outreach += 1;

});

const list = Object.values(employeeMap);

list.forEach(emp=>{
emp.conversion = emp.outreach ? ((emp.sales / emp.outreach)*100).toFixed(1) : 0;
});

list.sort((a,b)=>b.revenue-a.revenue);

setEmployees(list);

/* GLOBAL STATS */

const totalRevenue = list.reduce((sum,e)=>sum+e.revenue,0);
const totalSales = list.reduce((sum,e)=>sum+e.sales,0);
const totalOutreach = list.reduce((sum,e)=>sum+e.outreach,0);

setStats({
revenue:totalRevenue,
sales:totalSales,
outreach:totalOutreach,
employees:list.length
});

};

return(

<Layout>

<h1 style={{marginBottom:30}}>Employee Performance</h1>

{/* COMPANY STATS */}

<div style={{
display:"grid",
gridTemplateColumns:"repeat(4,1fr)",
gap:20,
marginBottom:40
}}>

<Card title="Total Revenue" value={`$${stats.revenue}`} />

<Card title="Approved Sales" value={stats.sales} />

<Card title="Total Outreach" value={stats.outreach} />

<Card title="Active Employees" value={stats.employees} />

</div>


{/* LEADERBOARD */}

<h2 style={{marginBottom:15}}>Top Performers</h2>

<div style={{
display:"grid",
gridTemplateColumns:"repeat(3,1fr)",
gap:20,
marginBottom:40
}}>

{employees.slice(0,3).map((emp,i)=>(

<div key={emp.email} style={leaderCard(i)}>

<h3 style={{marginBottom:10}}>

{i===0 && "🥇 "}
{i===1 && "🥈 "}
{i===2 && "🥉 "}

{emp.email}

</h3>

<p>Revenue: ${emp.revenue}</p>

<p>Sales: {emp.sales}</p>

</div>

))}

</div>


{/* PERFORMANCE TABLE */}

<h2 style={{marginBottom:15}}>Employee Stats</h2>

<div style={{
background:"#121212",
border:"1px solid #1f1f1f",
borderRadius:10,
overflow:"hidden"
}}>

<table style={{width:"100%",borderCollapse:"collapse"}}>

<thead style={{background:"#1a1a1a"}}>

<tr>

<th style={th}>Employee</th>
<th style={th}>Revenue</th>
<th style={th}>Sales</th>
<th style={th}>Outreach</th>
<th style={th}>Conversion</th>

</tr>

</thead>

<tbody>

{employees.map(emp=>(

<tr key={emp.email} style={{borderTop:"1px solid #1f1f1f"}}>

<td style={td}>{emp.email}</td>

<td style={td}>${emp.revenue}</td>

<td style={td}>{emp.sales}</td>

<td style={td}>{emp.outreach}</td>

<td style={td}>

<span style={conversionBadge(emp.conversion)}>
{emp.conversion}%
</span>

</td>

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

<div style={{
background:"#121212",
padding:20,
borderRadius:10,
border:"1px solid #1f1f1f"
}}>

<h4 style={{color:"#aaa"}}>{title}</h4>

<p style={{
fontSize:26,
fontWeight:700,
marginTop:10
}}>
{value}
</p>

</div>

);

}

/* STYLES */

const leaderCard=(i)=>({
background:"#121212",
padding:20,
borderRadius:10,
border:i===0 ? "2px solid #2ecc71" : "1px solid #1f1f1f"
});

const th={
textAlign:"left",
padding:14,
fontSize:14,
color:"#aaa"
};

const td={
padding:14
};

const conversionBadge=(val)=>{

if(val >= 10){
return{
background:"#2ecc71",
padding:"4px 10px",
borderRadius:20
};
}

if(val >= 5){
return{
background:"#f39c12",
padding:"4px 10px",
borderRadius:20
};
}

return{
background:"#e74c3c",
padding:"4px 10px",
borderRadius:20
};

};