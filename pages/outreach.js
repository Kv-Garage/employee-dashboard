import { useState, useEffect } from "react";
import Layout from "../components/Layout";
import { supabase } from "../lib/supabase";

export default function Outreach(){

const [business,setBusiness] = useState("");
const [contact,setContact] = useState("");
const [platform,setPlatform] = useState("");
const [status,setStatus] = useState("");
const [notes,setNotes] = useState("");
const [followUpDate,setFollowUpDate] = useState("");
const [message,setMessage] = useState("");
const [followUps,setFollowUps] = useState([]);

useEffect(()=>{
loadFollowUps();
},[]);

const loadFollowUps = async () => {

const { data:userData } = await supabase.auth.getUser();
const email = userData.user.email;

const { data } = await supabase
.from("outreach_logs")
.select("*")
.eq("user_email",email)
.not("follow_up_date","is",null)
.order("follow_up_date",{ascending:true});

setFollowUps(data || []);

};

const submitOutreach = async () => {

const { data:userData } = await supabase.auth.getUser();
const email = userData.user.email;

const { error } = await supabase
.from("outreach_logs")
.insert([
{
user_email: email,
business: business,
contact: contact,
platform: platform,
status: status,
notes: notes,
follow_up_date: followUpDate || null
}
]);

if(error){
setMessage(error.message);
return;
}

setMessage("Outreach saved successfully.");

setBusiness("");
setContact("");
setPlatform("");
setStatus("");
setNotes("");
setFollowUpDate("");

loadFollowUps();

};

return(

<Layout>

<h1 style={{marginBottom:30}}>Outreach Tracker</h1>

<div
style={{
background:"#121212",
padding:30,
borderRadius:10,
border:"1px solid #1f1f1f",
maxWidth:600
}}
>

<input
placeholder="Business Name"
value={business}
onChange={(e)=>setBusiness(e.target.value)}
style={{
width:"100%",
padding:12,
marginBottom:12,
background:"#0f0f0f",
border:"1px solid #2a2a2a",
color:"white",
borderRadius:6
}}
/>

<input
placeholder="Contact Info"
value={contact}
onChange={(e)=>setContact(e.target.value)}
style={{
width:"100%",
padding:12,
marginBottom:12,
background:"#0f0f0f",
border:"1px solid #2a2a2a",
color:"white",
borderRadius:6
}}
/>

<select
value={platform}
onChange={(e)=>setPlatform(e.target.value)}
style={{
width:"100%",
padding:12,
marginBottom:12,
background:"#0f0f0f",
border:"1px solid #2a2a2a",
color:"white",
borderRadius:6
}}
>
<option value="">Platform</option>
<option value="Instagram">Instagram</option>
<option value="Phone">Phone</option>
<option value="Text">Text</option>
<option value="Email">Email</option>
<option value="In Person">In Person</option>
</select>

<select
value={status}
onChange={(e)=>setStatus(e.target.value)}
style={{
width:"100%",
padding:12,
marginBottom:12,
background:"#0f0f0f",
border:"1px solid #2a2a2a",
color:"white",
borderRadius:6
}}
>
<option value="">Select Status</option>
<option value="Interested">Interested</option>
<option value="Follow Up">Follow Up</option>
<option value="Negotiating">Negotiating</option>
<option value="Closed">Closed</option>
<option value="Not Interested">Not Interested</option>
</select>

<textarea
placeholder="Notes"
value={notes}
onChange={(e)=>setNotes(e.target.value)}
style={{
width:"100%",
padding:12,
marginBottom:12,
background:"#0f0f0f",
border:"1px solid #2a2a2a",
color:"white",
borderRadius:6
}}
/>

<input
type="date"
value={followUpDate}
onChange={(e)=>setFollowUpDate(e.target.value)}
style={{
width:"100%",
padding:12,
marginBottom:20,
background:"#0f0f0f",
border:"1px solid #2a2a2a",
color:"white",
borderRadius:6
}}
/>

<button
onClick={submitOutreach}
style={{
padding:"12px 20px",
background:"#8b5e3c",
border:"none",
borderRadius:6,
color:"white",
cursor:"pointer"
}}
>
Save Outreach
</button>

<p style={{marginTop:15,color:"#ff6b6b"}}>
{message}
</p>

</div>

<div
style={{
marginTop:40,
background:"#121212",
padding:25,
borderRadius:10,
border:"1px solid #1f1f1f"
}}
>

<h2 style={{marginBottom:20}}>Upcoming Follow Ups</h2>

{followUps.length === 0 && (
<p style={{color:"#888"}}>No follow ups scheduled</p>
)}

{followUps.map((lead)=>(
<div
key={lead.id}
style={{
padding:15,
marginBottom:12,
background:"#0f0f0f",
border:"1px solid #2a2a2a",
borderRadius:6
}}
>

<p><strong>{lead.business}</strong></p>

<p style={{color:"#aaa"}}>
{lead.platform}: {lead.contact}
</p>

<p style={{color:"#888"}}>
Follow Up: {lead.follow_up_date}
</p>

<p style={{marginTop:6}}>
{lead.notes}
</p>

</div>
))}

</div>

</Layout>

);

}