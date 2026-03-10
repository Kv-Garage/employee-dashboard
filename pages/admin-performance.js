import { useEffect, useState } from "react";
import Layout from "../components/Layout";
import { supabase } from "../lib/supabase";

import {
BarChart,
Bar,
LineChart,
Line,
XAxis,
YAxis,
Tooltip,
ResponsiveContainer,
CartesianGrid,
Legend
} from "recharts";

export default function AdminPerformance(){

const [employees,setEmployees] = useState([]);
const [revenueChart,setRevenueChart] = useState([]);
const [conversionChart,setConversionChart] = useState([]);

const [stats,setStats] = useState({
revenue:0,
sales:0,
outreach:0,
conversion:0
});

useEffect(()=>{
loadData();
},[]);

const loadData = async () => {

const { data:sales } = await supabase
.from("sales")
.select("*")
.eq("status","approved");

const { data:outreach } = await supabase
.from("outreach_logs")
.select("*");

let map = {};

/* SALES DATA */

sales?.forEach(s=>{

if(!map[s.user_email]){
map[s.user_email] = {
email:s.user_email,
revenue:0,
sales:0,
outreach:0,
conversion:0
};
}

map[s.user_email].revenue += Number(s.amount);
map[s.user_email].sales += 1;

});

/* OUTREACH DATA */

outreach?.forEach(o=>{

if(!map[o.user_email]){
map[o.user_email] = {
email:o.user_email,
revenue:0,
sales:0,
outreach:0,
conversion:0
};
}

map[o.user_email].outreach += 1;

});

/* CONVERSION */

Object.values(map).forEach(emp=>{

if(emp.outreach > 0){
emp.conversion = ((emp.sales / emp.outreach)*100).toFixed(1);
}

});

const list = Object.values(map);

list.sort((a,b)=>b.revenue-a.revenue);

setEmployees(list);

/* GLOBAL METRICS */

const totalRevenue = list.reduce((sum,e)=>sum+e.revenue,0);
const totalSales = list.reduce((sum,e)=>sum+e.sales,0);
const totalOutreach = list.reduce((sum,e)=>sum+e.outreach,0);

const avgConversion = totalOutreach
? ((totalSales/totalOutreach)*100).toFixed(1)
:0;

setStats({
revenue:totalRevenue,
sales:totalSales,
outreach:totalOutreach,
conversion:avgConversion
});

/* CHART DATA */

setRevenueChart(list.map(e=>({
employee:e.email,
revenue:e.revenue
})));

setConversionChart(list.map(e=>({
employee:e.email,
conversion:e.conversion
})));

};

return(

<Layout>

<h1 style={{marginBottom:30}}>Performance Analytics</h1>

{/* KPI PANEL */}

<div style={{
display:"grid",
gridTemplateColumns:"repeat(4,1fr)",
gap:20,
marginBottom:40
}}>

<Card title="Total Revenue" value={`$${stats.revenue}`} />

<Card title="Approved Sales" value={stats.sales} />

<Card title="Total Outreach" value={stats.outreach} />

<Card title="Avg Conversion" value={`${stats.conversion}%`} />

</div>


{/* CHARTS */}

<div style={{
display:"grid",
gridTemplateColumns:"1fr 1fr",
gap:30,
marginBottom:40
}}>

{/* REVENUE CHART */}

<div style={panel}>

<h2 style={{marginBottom:20}}>Revenue by Employee</h2>

<ResponsiveContainer width="100%" height={300}>

<BarChart data={revenueChart}>

<CartesianGrid stroke="#1f1f1f"/>

<XAxis dataKey="employee" stroke="#aaa"/>

<YAxis stroke="#aaa"/>

<Tooltip/>

<Bar dataKey="revenue" fill="#2ecc71"/>

</BarChart>

</ResponsiveContainer>

</div>


{/* CONVERSION CHART */}

<div style={panel}>

<h2 style={{marginBottom:20}}>Conversion Rate by Employee</h2>

<ResponsiveContainer width="100%" height={300}>

<LineChart data={conversionChart}>

<CartesianGrid stroke="#1f1f1f"/>

<XAxis dataKey="employee" stroke="#aaa"/>

<YAxis stroke="#aaa"/>

<Tooltip/>

<Legend/>

<Line
type="monotone"
dataKey="conversion"
stroke="#3498db"
strokeWidth={3}
/>

</LineChart>

</ResponsiveContainer>

</div>

</div>


{/* PERFORMANCE TABLE */}

<div style={panel}>

<h2 style={{marginBottom:20}}>Employee Performance</h2>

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