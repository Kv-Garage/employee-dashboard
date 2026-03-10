import { useEffect, useState } from "react";
import Layout from "../components/Layout";
import { supabase } from "../lib/supabase";

export default function AdminDashboard(){

const [revenue,setRevenue] = useState(0);
const [salesCount,setSalesCount] = useState(0);
const [pending,setPending] = useState(0);
const [outreach,setOutreach] = useState(0);
const [leaderboard,setLeaderboard] = useState([]);

useEffect(()=>{
loadData();
},[]);

const loadData = async () => {

/* approved company revenue */

const { data:approvedSales } = await supabase
.from("sales")
.select("*")
.eq("status","approved");

let totalRevenue = 0;

approvedSales?.forEach(s=>{
totalRevenue += s.amount;
});

setRevenue(totalRevenue);
setSalesCount(approvedSales?.length || 0);

/* pending sales */

const { data:pendingSales } = await supabase
.from("sales")
.select("*")
.eq("status","pending");

setPending(pendingSales?.length || 0);

/* outreach */

const { data:outreachLogs } = await supabase
.from("outreach_logs")
.select("*");

setOutreach(outreachLogs?.length || 0);

/* leaderboard */

const { data:allSales } = await supabase
.from("sales")
.select("*")
.eq("status","approved");

let employeeTotals = {};

allSales?.forEach(s=>{

if(!employeeTotals[s.user_email]){
employeeTotals[s.user_email] = 0;
}

employeeTotals[s.user_email] += s.amount;

});

const board = Object.keys(employeeTotals).map(email=>({
email,
revenue: employeeTotals[email]
}));

board.sort((a,b)=>b.revenue-a.revenue);

setLeaderboard(board);

};

const goal = 20000;

const progress = (revenue/goal)*100;

const card = {
background:"#121212",
padding:25,
borderRadius:10,
border:"1px solid #1f1f1f",
minWidth:220
};

return(

<Layout>

<h1 style={{marginBottom:30}}>Admin Command Center</h1>

<div style={{display:"flex",gap:20,marginBottom:40}}>

<div style={card}>
<p style={{color:"#888"}}>Company Revenue</p>
<h2>${revenue}</h2>
</div>

<div style={card}>
<p style={{color:"#888"}}>Approved Sales</p>
<h2>{salesCount}</h2>
</div>

<div style={card}>
<p style={{color:"#888"}}>Pending Sales</p>
<h2>{pending}</h2>
</div>

<div style={card}>
<p style={{color:"#888"}}>Total Outreach</p>
<h2>{outreach}</h2>
</div>

</div>

<div style={{
background:"#121212",
padding:30,
borderRadius:10,
border:"1px solid #1f1f1f",
marginBottom:30
}}>

<h2 style={{marginBottom:15}}>Company Goal</h2>

<div style={{
width:"100%",
height:12,
background:"#1a1a1a",
borderRadius:6
}}>

<div style={{
width:`${progress}%`,
height:"100%",
background:"#8b5e3c",
borderRadius:6
}}/>

</div>

<p style={{marginTop:10}}>
${revenue} / $20000 goal
</p>

</div>

<h2 style={{marginBottom:20}}>Employee Leaderboard</h2>

{leaderboard.map(emp=>(

<div
key={emp.email}
style={{
background:"#121212",
padding:20,
borderRadius:10,
border:"1px solid #1f1f1f",
marginBottom:15
}}
>

<p>{emp.email}</p>

<h3>${emp.revenue}</h3>

</div>

))}

</Layout>

);

}