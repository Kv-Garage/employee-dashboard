import { useEffect, useState } from "react";
import Layout from "../components/Layout";
import { supabase } from "../lib/supabase";

export default function Clock(){

const [status,setStatus] = useState("loading");
const [message,setMessage] = useState("");
const [clockInTime,setClockInTime] = useState(null);
const [liveSeconds,setLiveSeconds] = useState(0);
const [history,setHistory] = useState([]);
const [todayHours,setTodayHours] = useState(0);
const [weekHours,setWeekHours] = useState(0);

useEffect(()=>{
loadPage();
},[]);

const loadPage = async () => {

const { data:userData } = await supabase.auth.getUser();
const email = userData.user.email;

/* ACTIVE CLOCK SESSION */

const { data:active } = await supabase
.from("clock_logs")
.select("*")
.eq("user_email",email)
.is("clock_out",null)
.order("clock_in",{ascending:false})
.limit(1)
.single();

if(active){
setStatus("clocked_in");
setClockInTime(active.clock_in);
}else{
setStatus("clocked_out");
}

/* LOAD HISTORY */

const { data:logs } = await supabase
.from("clock_logs")
.select("*")
.eq("user_email",email)
.order("clock_in",{ascending:false})
.limit(20);

setHistory(logs || []);

/* TODAY HOURS */

const today = new Date().toISOString().split("T")[0];

let todayTotal = 0;

logs?.forEach(row=>{
if(row.clock_in?.startsWith(today)){
todayTotal += row.hours_worked || 0;
}
});

setTodayHours(todayTotal.toFixed(2));

/* WEEK HOURS */

const now = new Date();
const day = now.getDay();

const monday = new Date(now);

monday.setDate(now.getDate() - day + (day === 0 ? -6 : 1));
monday.setHours(0,0,0,0);

let weekTotal = 0;

logs?.forEach(row=>{
if(new Date(row.clock_in) >= monday){
weekTotal += row.hours_worked || 0;
}
});

setWeekHours(weekTotal.toFixed(2));

};

const clockIn = async () => {

const { data:userData } = await supabase.auth.getUser();
const email = userData.user.email;

await supabase.from("clock_logs").insert([
{
user_email: email,
clock_in: new Date().toISOString()
}
]);

setMessage("Clocked in.");
loadPage();

};

const clockOut = async () => {

const { data:userData } = await supabase.auth.getUser();
const email = userData.user.email;

const { data:session } = await supabase
.from("clock_logs")
.select("*")
.eq("user_email",email)
.is("clock_out",null)
.single();

await supabase
.from("clock_logs")
.update({
clock_out: new Date().toISOString()
})
.eq("id",session.id);

setMessage("Clocked out.");
loadPage();

};

/* TIME FORMAT — EST */

/* TIME FORMAT — FORCE EASTERN TIME */

const formatTime = (time) => {

if(!time) return "-";

const date = new Date(time);

return date.toLocaleTimeString("en-US",{
timeZone: "America/New_York",
hour12: true,
hour: "numeric",
minute: "2-digit"
});

};

const formatDate = (time) => {

if(!time) return "-";

const date = new Date(time);

return date.toLocaleDateString("en-US",{
timeZone: "America/New_York",
month: "numeric",
day: "numeric",
year: "numeric"
});

};

/* FORMAT HOURS */

const formatHours = (value)=>{

if(value === null || value === undefined) return "-";

return Number(value).toFixed(2);

};

const card={
background:"#121212",
padding:30,
borderRadius:10,
border:"1px solid #1f1f1f",
marginBottom:25
};

return(

<Layout>

<h1 style={{marginBottom:30}}>Clock</h1>

{/* STATUS */}

<div style={card}>

<h3>Status</h3>

{status === "clocked_in" && (
<>
<p>You clocked in at {formatTime(clockInTime)}</p>

<button
onClick={clockOut}
style={{
marginTop:15,
padding:"14px 26px",
background:"#8b5e3c",
border:"none",
borderRadius:6,
color:"white",
cursor:"pointer"
}}
>
Clock Out
</button>
</>
)}

{status === "clocked_out" && (
<>
<p>You are currently clocked out</p>

<button
onClick={clockIn}
style={{
marginTop:15,
padding:"14px 26px",
background:"#8b5e3c",
border:"none",
borderRadius:6,
color:"white",
cursor:"pointer"
}}
>
Clock In
</button>
</>
)}

<p style={{marginTop:10,color:"#ff6b6b"}}>
{message}
</p>

</div>

{/* WORK SUMMARY */}

<div style={card}>

<h3>Work Summary</h3>

<p style={{fontSize:20}}>
Today: <strong>{todayHours}</strong> hrs
</p>

<p style={{fontSize:20}}>
This Week: <strong>{weekHours}</strong> hrs
</p>

</div>

{/* HISTORY */}

<div style={card}>

<h3>Recent Sessions</h3>

<table style={{width:"100%"}}>

<thead>
<tr style={{textAlign:"left",color:"#aaa"}}>
<th>Date</th>
<th>In</th>
<th>Out</th>
<th>Hours</th>
</tr>
</thead>

<tbody>

{history.map(row=>(
<tr key={row.id}>
<td>{formatDate(row.clock_in)}</td>
<td>{formatTime(row.clock_in)}</td>
<td>{formatTime(row.clock_out)}</td>
<td>{formatHours(row.hours_worked)}</td>
</tr>
))}

</tbody>

</table>

</div>

</Layout>

);

}