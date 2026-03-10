import Link from "next/link";
import { useRouter } from "next/router";
import { useEffect, useState } from "react";
import { supabase } from "../lib/supabase";

export default function Layout({ children }) {

const router = useRouter();

const [role,setRole] = useState(null);

useEffect(()=>{
loadRole();
},[]);

const loadRole = async () => {

const { data } = await supabase.auth.getUser();

if(!data.user) return;

const { data:userData } = await supabase
.from("users")
.select("role")
.eq("email", data.user.email)
.single();

if(userData){
setRole(userData.role);
}

};

const logout = async () => {
await supabase.auth.signOut();
router.push("/");
};

const getNavStyle = (path) => {

const active = router.pathname === path;

return {
padding:"12px 16px",
borderRadius:8,
textDecoration:"none",
fontSize:15,
transition:"all 0.2s",
cursor:"pointer",
background: active ? "#1c1c1c" : "transparent",
border: active ? "1px solid #2a2a2a" : "1px solid transparent",
color: active ? "white" : "#aaa",
fontWeight: active ? 600 : 400
};

};

return (

<div style={{
display:"flex",
minHeight:"100vh",
background:"#050505",
color:"white",
fontFamily:"-apple-system,BlinkMacSystemFont,Segoe UI,Roboto"
}}>

<div style={{
width:240,
background:"#0f0f0f",
padding:30,
borderRight:"1px solid #1f1f1f",
display:"flex",
flexDirection:"column"
}}>

<h2 style={{marginBottom:40}}>
KV Garage
</h2>

<nav style={{display:"flex",flexDirection:"column",gap:8}}>

{/* EMPLOYEE NAV */}

{role === "employee" && (
<>
<Link href="/employee-dashboard" style={getNavStyle("/employee-dashboard")}>Dashboard</Link>
<Link href="/outreach" style={getNavStyle("/outreach")}>Outreach</Link>
<Link href="/content" style={getNavStyle("/content")}>Content</Link>
<Link href="/sales" style={getNavStyle("/sales")}>Sales</Link>
<Link href="/clock" style={getNavStyle("/clock")}>Clock</Link>
<Link href="/performance" style={getNavStyle("/performance")}>Performance</Link>
</>
)}

{/* ADMIN NAV */}

{role === "admin" && (
<>
<Link href="/admin-dashboard" style={getNavStyle("/admin-dashboard")}>Dashboard</Link>
<Link href="/admin-sales" style={getNavStyle("/admin-sales")}>Sales Approval</Link>
<Link href="/admin-employees" style={getNavStyle("/admin-employees")}>Employees</Link>
<Link href="/admin-outreach" style={getNavStyle("/admin-outreach")}>Outreach Analytics</Link>
<Link href="/admin-performance" style={getNavStyle("/admin-performance")}>Performance</Link>
</>
)}

</nav>

<div style={{marginTop:"auto"}}>

<button
onClick={logout}
style={{
width:"100%",
padding:"12px",
background:"#8b5e3c",
border:"none",
borderRadius:8,
color:"white",
cursor:"pointer",
marginTop:30,
fontWeight:500
}}
>
Logout
</button>

</div>

</div>

<div style={{flex:1,padding:50}}>

{children}

</div>

</div>

);

}