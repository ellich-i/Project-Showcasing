import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Terminal, Eye, EyeOff } from 'lucide-react'
import { authRequest } from '../auth'

export default function AuthPage({register=false,onLogin}) {
  const navigate=useNavigate()
  const [form,setForm]=useState({full_name:'',email:'',password:'',confirm:''})
  const [show,setShow]=useState(false)
  const [error,setError]=useState('')
  const [busy,setBusy]=useState(false)
  const field='w-full rounded-lg border border-slate-300 bg-transparent px-4 py-3 text-sm outline-none focus:border-brand-600 dark:border-slate-700 dark:text-white'
  function update(e){setForm({...form,[e.target.name]:e.target.value})}
  async function submit(e){
    e.preventDefault();setError('')
    if(register && form.password!==form.confirm){setError('Passwords do not match.');return}
    setBusy(true)
    try {
      const {full_name,email,password}=form
      const data=await authRequest(register?'register':'login',register?{full_name,email,password}:{email,password})
      if(register) navigate('/login',{state:{registered:true}})
      else {onLogin(data.user);navigate('/')}
    } catch(e){setError(e.message==='Failed to fetch'?'Cannot connect to the backend. Check that it is running.':e.message)} finally{setBusy(false)}
  }
  return <main className="flex min-h-[calc(100vh-4rem)] items-center justify-center px-4 py-10">
    <section className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-8 shadow-sm dark:border-slate-800 dark:bg-slate-900">
      <div className="mb-7 text-center"><div className="mx-auto mb-4 grid h-12 w-12 place-items-center rounded-xl bg-brand-600 text-white"><Terminal size={24}/></div><h1 className="text-2xl font-bold">{register?'Create Account':'Welcome Back'}</h1><p className="mt-2 text-sm text-slate-500 dark:text-slate-400">{register?'Join IT Showcase Hub.':'Sign in to your IT Showcase Hub account.'}</p></div>
      {error && <p role="alert" className="mb-4 rounded-lg bg-red-50 p-3 text-sm text-red-700">{error}</p>}
      <form onSubmit={submit} className="space-y-4">
        {register && <label className="block text-sm font-medium">Full Name<input className={`${field} mt-2`} name="full_name" value={form.full_name} onChange={update} autoComplete="name" maxLength={150} required/></label>}
        <label className="block text-sm font-medium">Email Address<input className={`${field} mt-2`} name="email" type="email" value={form.email} onChange={update} autoComplete="email" maxLength={255} required/></label>
        <div><label htmlFor="password" className="block text-sm font-medium">Password</label><div className="relative mt-2"><input id="password" className={`${field} pr-12`} name="password" type={show?'text':'password'} value={form.password} onChange={update} autoComplete={register?'new-password':'current-password'} minLength={register?8:undefined} required/><button type="button" aria-label={show?'Hide password':'Show password'} onClick={()=>setShow(!show)} className="absolute right-4 top-3 text-slate-500">{show?<EyeOff size={18}/>:<Eye size={18}/>}</button></div></div>
        {register && <label className="block text-sm font-medium">Confirm Password<input className={`${field} mt-2`} name="confirm" type="password" value={form.confirm} onChange={update} autoComplete="new-password" required/></label>}
        <button disabled={busy} className="w-full rounded-lg bg-brand-600 py-3 text-sm font-semibold text-white hover:bg-brand-700 disabled:opacity-50">{busy?'Please wait…':register?'Create Account':'Sign In'}</button>
      </form>
      <p className="mt-6 text-center text-sm text-slate-500 dark:text-slate-400">{register?'Already have an account?':'Don’t have an account?'} <Link className="font-semibold text-brand-600 dark:text-brand-400" to={register?'/login':'/register'}>{register?'Login':'Register'}</Link></p>
      <Link to="/" className="mt-4 block text-center text-sm text-slate-500">Back to Home</Link>
    </section>
  </main>
}
