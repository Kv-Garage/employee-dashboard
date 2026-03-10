import { useState } from "react";
import Layout from "../components/Layout";
import { supabase } from "../lib/supabase";

export default function Sales(){

const [client,setClient] = useState("");
const [amount,setAmount] = useState("");
const [message,setMessage] = useState("");

const submitSale = async () => {

const { data:userData } = await supabase.auth.getUser();

const email = userData.user.email;

const { error } = await supabase
.from("sales")
.insert([
{
user_email: email,
client: client,
amount: Number(amount)
}
]);

if(error){
setMessage(error.message);
return;
}

setMessage("Sale submitted for approval.");

setClient("");
setAmount("");

};

return(

<Layout>

<h1 style={{marginBottom:30}}>Sales Submission</h1>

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
placeholder="Client Name"
value={client}
onChange={(e)=>setClient(e.target.value)}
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
placeholder="Sale Amount"
value={amount}
onChange={(e)=>setAmount(e.target.value)}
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
onClick={submitSale}
style={{
padding:"12px 20px",
background:"#8b5e3c",
border:"none",
borderRadius:6,
color:"white",
cursor:"pointer"
}}
>
Submit Sale
</button>

<p style={{marginTop:15,color:"#ff6b6b"}}>
{message}
</p>

</div>

</Layout>

);

}