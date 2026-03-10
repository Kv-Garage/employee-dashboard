import { useEffect, useState } from "react";
import Layout from "../components/Layout";
import { supabase } from "../lib/supabase";

export default function EmployeeDashboard(){

const [revenue,setRevenue] = useState(0);
const [salesCount,setSalesCount] = useState(0);
const [submitted,setSubmitted] = useState(0);
const [outreach,setOutreach] = useState(0);

useEffect(()=>{
loadData();
},[]);

const loadData = async () => {

const { data:userData } = await supabase.auth.getUser();

const email = userData.user.email;

/* approved sales */

const { data:sales } = await supabase
.from("sales")
.select("*")
.eq("user_email",email)
.eq("status","approved");

let total = 0;

sales?.forEach(s=>{
total += s.amount;
});

setRevenue(total);
setSalesCount(sales?.length || 0);

/* submitted sales */

const { data:submittedSales } = await supabase
.from("sales")
.select("*")
.eq("user_email",email);

setSubmitted(submittedSales?.length || 0);

/* outreach */

const { data:outreachLogs } = await supabase
.from("outreach_logs")
.select("*")
.eq("user_email",email);

setOutreach(outreachLogs?.length || 0);

};

const goal = 5000;

const progress = (revenue / goal) * 100;

const card = {
background:"#121212",
padding:25,
borderRadius:10,
border:"1px solid #1f1f1f",
minWidth:220
};

return(

<Layout>

<h1 style={{marginBottom:30}}>Dashboard</h1>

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
<p style={{color:"#888"}}>Sales Submitted</p>
<h2>{submitted}</h2>
</div>

<div style={card}>
<p style={{color:"#888"}}>Outreach</p>
<h2>{outreach}</h2>
</div>

</div>

<div style={{
background:"#121212",
padding:30,
borderRadius:10,
border:"1px solid #1f1f1f"
}}>

<h2 style={{marginBottom:15}}>Revenue Goal</h2>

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
${revenue} / $5000 weekly goal
</p>

</div>

</Layout>

);

}