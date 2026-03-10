import { useState } from "react";
import { supabase } from "../lib/supabase";
import { useRouter } from "next/router";

export default function Home() {

const router = useRouter();

const [email,setEmail] = useState("");
const [password,setPassword] = useState("");
const [message,setMessage] = useState("");

const login = async () => {

setMessage("Signing in...");

const { data, error } = await supabase.auth.signInWithPassword({
email,
password
});

if(error){
setMessage(error.message);
return;
}

/* get role from users table */

const { data:userData, error:userError } = await supabase
.from("users")
.select("role")
.eq("email", email)
.single();

if(userError || !userData){
setMessage("User role not found.");
return;
}

/* route based on role */

if(userData.role === "admin"){
router.push("/admin-dashboard");
return;
}

if(userData.role === "employee"){
router.push("/employee-dashboard");
return;
}

setMessage("Role not recognized.");

};

const resetPassword = async () => {

if(!email){
setMessage("Enter your email first.");
return;
}

const { error } = await supabase.auth.resetPasswordForEmail(email);

if(error){
setMessage(error.message);
}else{
setMessage("Password reset email sent.");
}

};

return(

<div
style={{
height:"100vh",
backgroundColor:"#050505",
display:"flex",
justifyContent:"center",
alignItems:"center",
fontFamily:"-apple-system,BlinkMacSystemFont,Segoe UI,Roboto"
}}
>

<div
style={{
width:360,
backgroundColor:"#141414",
borderRadius:12,
padding:40,
boxShadow:"0px 20px 60px rgba(0,0,0,0.6)"
}}
>

<h1
style={{
textAlign:"center",
color:"white",
marginBottom:8,
fontWeight:600
}}
>
KV Garage
</h1>

<p
style={{
textAlign:"center",
color:"#999",
marginBottom:30,
fontSize:14
}}
>
Employee Portal
</p>

<input
style={{
width:"100%",
padding:12,
marginBottom:12,
borderRadius:6,
border:"1px solid #2a2a2a",
backgroundColor:"#0f0f0f",
color:"white",
fontSize:14
}}
placeholder="Email"
onChange={(e)=>setEmail(e.target.value)}
/>

<input
type="password"
style={{
width:"100%",
padding:12,
marginBottom:16,
borderRadius:6,
border:"1px solid #2a2a2a",
backgroundColor:"#0f0f0f",
color:"white",
fontSize:14
}}
placeholder="Password"
onChange={(e)=>setPassword(e.target.value)}
/>

<button
onClick={login}
style={{
width:"100%",
padding:12,
backgroundColor:"#8b5e3c",
border:"none",
borderRadius:6,
color:"white",
fontWeight:600,
cursor:"pointer",
marginBottom:10
}}
>
Login
</button>

<button
onClick={resetPassword}
style={{
width:"100%",
padding:12,
backgroundColor:"#222",
border:"none",
borderRadius:6,
color:"#bbb",
cursor:"pointer"
}}
>
Forgot Password
</button>

<p
style={{
marginTop:22,
fontSize:12,
textAlign:"center",
color:"#777"
}}
>
Support: kvgarage@kvgarage.com
<br/>
9AM – 6PM EST
</p>

<p
style={{
textAlign:"center",
color:"#ff6b6b",
marginTop:10,
fontSize:13
}}
>
{message}
</p>

</div>

</div>

);

}