import express from 'express'
import fs from 'fs'
import path from 'path'
import cors from 'cors'
const app = express()
const PORT = process.env.PORT || 8000
app.use(cors())
app.use(express.json())
app.use(express.static('.'))
const DB_DIR = path.join(process.cwd(), 'Database')
if (!fs.existsSync(DB_DIR)) fs.mkdirSync(DB_DIR, {recursive:true})
app.post('/api/register', (req,res)=>{
  const {username,email,password}=req.body
  if(!username||!email||!password) return res.json({status:false,msg:'Faltan datos'})
  const safe=username.replace(/[^a-zA-Z0-9_-]/g,'_')
  const file=path.join(DB_DIR,safe+'.json')
  if(fs.existsSync(file)) return res.json({status:false,msg:'Usuario ya existe w'})
  const data={username,email,password,created:new Date().toISOString(),plan:'gratuito',chats:[]}
  fs.writeFileSync(file, JSON.stringify(data,null,2))
  res.json({status:true,user:data})
})
app.post('/api/login',(req,res)=>{
  const {username,password}=req.body
  const safe=username.replace(/[^a-zA-Z0-9_-]/g,'_')
  const file=path.join(DB_DIR,safe+'.json')
  if(!fs.existsSync(file)) return res.json({status:false,msg:'No existe'})
  const data=JSON.parse(fs.readFileSync(file,'utf8'))
  if(data.password!==password) return res.json({status:false,msg:'Contraseña incorrecta'})
  res.json({status:true,user:data})
})
app.get('/api/chat', async (req,res)=>{
  const q=req.query.q
  if(!q) return res.json({response:'no query'})
  try{
    let r=await fetch(`https://nyxdlapi.vercel.app/api/ai/chat?apikey=nyx_KThjLiCptE_JO2gqkZcBwflXPNpTKOPj&prompt=${encodeURIComponent(q)}`)
    let j=await r.json()
    if(j?.result?.response) return res.json({response:j.result.response})
  }catch{}
  try{
    let r=await fetch(`https://luxinfinity.vercel.app/api/ai/gemini?query=${encodeURIComponent(q)}`)
    let j=await r.json()
    if(j?.data?.response) return res.json({response:j.data.response})
  }catch{}
  try{
    let r=await fetch(`https://api.lempi.lat/ai/gemini?apikey=lem377&text=${encodeURIComponent(q)}`)
    let j=await r.json()
    if(j?.resultado?.respuesta) return res.json({response:j.resultado.respuesta})
  }catch{}
  res.json({response:'⚠️ Todas las APIs caídas, intenta luego (•ө•)♡'})
})
app.get('/api/img', async (req,res)=>{
  const q=req.query.q
  try{
    let r=await fetch(`https://nyxdlapi.vercel.app/api/ai/text2img?apikey=nyx_KThjLiCptE_JO2gqkZcBwflXPNpTKOPj&prompt=${encodeURIComponent(q)}`)
    let j=await r.json()
    if(j?.result?.image) return res.json({image:j.result.image})
  }catch{}
  res.json({image:`https://image.pollinations.ai/prompt/${encodeURIComponent(q)}?nologo=true`})
})
app.listen(PORT,()=>console.log(`Lunaris corriendo en http://localhost:${PORT}`))
