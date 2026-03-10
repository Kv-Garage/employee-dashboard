import { useState } from "react";
import Layout from "../components/Layout";
import { supabase } from "../lib/supabase";

export default function Content(){

const [platform,setPlatform] = useState("");
const [link,setLink] = useState("");
const [notes,setNotes] = useState("");
const [message,setMessage] = useState("");

const submitContent = async () => {

const { data:userData } = await supabase.auth.getUser();

const email = userData.user.email;

const { error } = await supabase
.from("content_logs")
.insert([
{
user_email: email,
platform: platform,
link: link,
notes: notes
}
]);

if(error){
setMessage(error.message);
return;
}

setMessage("Content saved.");

setPlatform("");
setLink("");
setNotes("");

};

return(

<Layout>

<h1 style={{marginBottom:30}}>Content Log</h1>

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
placeholder="Platform (Instagram / TikTok / YouTube)"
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
/>

<input
placeholder="Content Link"
value={link}
onChange={(e)=>setLink(e.target.value)}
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

<textarea
placeholder="Notes"
value={notes}
onChange={(e)=>setNotes(e.target.value)}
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
onClick={submitContent}
style={{
padding:"12px 20px",
background:"#8b5e3c",
border:"none",
borderRadius:6,
color:"white",
cursor:"pointer"
}}
>
Save Content
</button>

<p style={{marginTop:15,color:"#ff6b6b"}}>
{message}
</p>

</div>

</Layout>

);

}