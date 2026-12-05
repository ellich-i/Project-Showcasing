import { useEffect, useState } from 'react'
import { BrowserRouter, Routes, Route, Navigate, useNavigate, useLocation } from 'react-router-dom'
import Navbar from './components/Navbar'
import Hero from './components/Hero'
import ProjectSection from './components/ProjectSection'
import Categories from './components/Categories'
import { projects } from './data/mockData'
import AuthPage from './pages/AuthPage'
import { authRequest } from './auth'
function Site(){
  const [user,setUser]=useState(null)
  const [error,setError]=useState('')
  const navigate=useNavigate()
  const location=useLocation()
  useEffect(()=>{let active=true;authRequest('me').then(data=>{if(active)setUser(data.user)}).catch(()=>{});return()=>{active=false}},[])
  async function logout(){try{await authRequest('logout',{});setUser(null);setError('');navigate('/login')}catch(e){setError(e.message)}}
  return <div className="min-h-screen bg-brand-50/60 text-slate-900 dark:bg-navy-950 dark:text-slate-100">
    <Navbar user={user} onLogout={logout}/>
    {error && <p role="alert" className="p-3 text-center text-red-600">{error}</p>}
    {location.pathname==='/login' && location.state?.registered && <p role="status" className="p-3 text-center text-green-700 dark:text-green-300">Account created. You can now sign in.</p>}
    <Routes>
      <Route path="/" element={<main><Hero/><ProjectSection title="Featured Projects" subtitle="Hand-picked by the admins." projects={projects.slice(0,3)}/><Categories/></main>}/>
      <Route path="/login" element={user?<Navigate to="/" replace/>:<AuthPage key="login" onLogin={setUser}/>}/>
      <Route path="/register" element={user?<Navigate to="/" replace/>:<AuthPage key="register" register onLogin={setUser}/>}/>
      <Route path="*" element={<Navigate to="/" replace/>}/>
    </Routes>
  </div>
}
export default function App(){return <BrowserRouter><Site/></BrowserRouter>}
