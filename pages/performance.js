import { useEffect, useState } from "react";
import Layout from "../components/Layout";
import { supabase } from "../lib/supabase";

import {
BarChart,
Bar,
XAxis,
YAxis,
Tooltip,
ResponsiveContainer
} from "recharts";

export default function Performance(){

const [revenue,setRevenue] = useState(0);
const [salesCount,setSalesCount] = useState(0);
const [outreach,setOutreach] = useState(0);
const [conversion,setConversion] = useState(0);

useEffect(()=>{
loadData();
},[]);

const loadData = async () => {

const { data:userData } = await supabase.auth.getUser();
const email = userData.user.email;

/* APPROVED SALES */

/* APPROVED SALES THIS WEEK */

const now = new Date();
const day = now.getDay();

const monday = new Date(now);

monday.setDate(now.getDate() - day + (day === 0 ? -6 : 1));
monday.setHours(0,0,0,0);

const { data:sales } = await supabase
.from("sales")
.select("*")
.eq("user_email",email)
.eq("status","approved")
.gte("created_at",monday.toISOString());
/* OUTREACH */

const { data:outreachLogs } = await supabase
.from("outreach_logs")
.select("*")
.eq("user_email",email);

setOutreach(outreachLogs?.length || 0);

/* CONVERSION */

if(outreachLogs?.length > 0){

const rate = (sales?.length || 0) / outreachLogs.length * 100;

setConversion(rate.toFixed(1));

}

};

/* WEEKLY GOAL */

const goal = 5000;

const progress = Math.min(revenue / goal * 100,100);

const chartData = [
{
name:"Progress",
value:revenue
},
{
name:"Remaining",
value:Math.max(goal - revenue,0)
}
];

const card={
background:"#121212",
padding:25,
borderRadius:10,
border:"1px solid #1f1f1f",
minWidth:220
};

return(

<Layout>

<h1 style={{marginBottom:30}}>Performance</h1>

{/* METRIC CARDS */}

<div style={{display:"flex",gap:20,marginBottom:40}}>

<div style={card}>
<p style={{color:"#888"}}>Revenue</p>
<h2>${revenue}</h2>
</div>

<div style={card}>
<p style={{color:"#888"}}>Approved Sales</p>
<h2>{salesCount}</h2>
</div>

<div style={card}>
<p style={{color:"#888"}}>Outreach</p>
<h2>{outreach}</h2>
</div>

<div style={card}>
<p style={{color:"#888"}}>Conversion Rate</p>
<h2>{conversion}%</h2>
</div>

</div>

{/* GOAL CHART */}

<div style={{
background:"#121212",
padding:30,
borderRadius:10,
border:"1px solid #1f1f1f"
}}>

<h2 style={{marginBottom:20}}>Weekly Goal Progress</h2>

<ResponsiveContainer width="100%" height={300}>

<BarChart data={chartData}>

<XAxis dataKey="name"/>

<YAxis/>

<Tooltip/>

<Bar dataKey="value" />

</BarChart>

</ResponsiveContainer>

</div>

</Layout>

);

}