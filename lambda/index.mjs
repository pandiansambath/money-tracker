import {DynamoDBClient,GetItemCommand,PutItemCommand,UpdateItemCommand,DeleteItemCommand,ScanCommand} from '@aws-sdk/client-dynamodb';
import {SESv2Client,SendEmailCommand} from '@aws-sdk/client-sesv2';
import {readFile} from 'node:fs/promises'; import {createHash,createHmac,randomBytes,randomInt,createECDH,createPrivateKey,sign as ecSign,scryptSync,timingSafeEqual} from 'node:crypto'; import path from 'node:path';
const db=new DynamoDBClient({}),ses=new SESv2Client({}),{TABLE:TableName,SECRET,EMAIL,ORIGIN}=process.env,root=path.resolve('public'),OWNER=EMAIL.trim().toLowerCase();
const SAFE={'strict-transport-security':'max-age=31536000','x-content-type-options':'nosniff','referrer-policy':'no-referrer','permissions-policy':'camera=(), microphone=(), geolocation=()',
 'content-security-policy':"default-src 'self'; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; font-src https://fonts.gstatic.com; img-src 'self' data:; object-src 'none'; base-uri 'none'; frame-ancestors 'none'; form-action 'self'"};
const json=(statusCode,o={})=>({statusCode,headers:{...SAFE,'content-type':'application/json','cache-control':'no-store'},body:JSON.stringify(o)});
const S=v=>({S:String(v)}),N=v=>({N:String(v)});
const get=async id=>(await db.send(new GetItemCommand({TableName,Key:{id:S(id)},ConsistentRead:true}))).Item;
const update=(id,UpdateExpression,v,ConditionExpression)=>db.send(new UpdateItemCommand({TableName,Key:{id:S(id)},UpdateExpression,ConditionExpression,ExpressionAttributeValues:v,ReturnValues:'ALL_NEW'}));
const failed=x=>x.name==='ConditionalCheckFailedException';
const sha=v=>createHash('sha256').update(v).digest('hex'),same=(a,b)=>a.length===b.length&&timingSafeEqual(Buffer.from(a),Buffer.from(b));
const hashPw=(p,salt)=>scryptSync(p,salt,64).toString('hex');
const sign=b=>createHmac('sha256',SECRET).update(b).digest('base64url');
const token=(e,v)=>{const b=Buffer.from(JSON.stringify({e,v,x:Date.now()+30*864e5})).toString('base64url');return b+'.'+sign(b)};
async function authed(t=''){const[b,s]=t.split('.');if(!b||!s||!same(s,sign(b)))return null;const{e,v,x}=JSON.parse(Buffer.from(b,'base64url'));
 return x>Date.now()&&+(await get('user#'+e))?.ver?.N===v?e:null}
const MAX_USERS=30,DAY=172800,today=()=>new Date().toISOString().slice(0,10);
async function auth(route,{email='',password='',code=''}){
 const mail=String(email).trim().toLowerCase(),id='user#'+mail,now=Date.now();
 if(mail.length>100||!/^[^\s@#]+@[^\s@#]+\.[^\s@#]+$/.test(mail))return json(400,{error:'Enter a valid email'});
 if(route==='code'){if(!(await get(id))?.pw)return json(200);
  if(await hit('mail#'+mail+today(),DAY)>5||await hit('mail#'+today(),DAY)>50)return json(429,{error:'Daily code limit reached. Try tomorrow'});
  const c=String(randomInt(1e7,1e8));
  try{await update(id,'SET code=:c, codeExp=:e, codeAt=:n, tries=:z',{':c':S(sha(c)),':e':N(now+6e5),':n':N(now),':z':N(0),':o':N(now-6e4)},'attribute_not_exists(codeAt) OR codeAt < :o')}catch(x){if(failed(x))return json(429,{error:'Wait a minute before asking again'});throw x}
  try{await ses.send(new SendEmailCommand({FromEmailAddress:OWNER,Destination:{ToAddresses:[mail]},Content:{Simple:{Subject:{Data:'Your Money Tracker code'},Body:{Text:{Data:`Your code is ${c}. It works for 10 minutes.`}}}}}))}
  catch(x){if(x.name==='MessageRejected')return json(400,{error:'Could not email you. Ask the app owner for help'});throw x}
  return json(200)}
 if(typeof password!=='string'||password.length<8||password.length>100)return json(400,{error:'Password needs 8 to 100 characters'});
 const salt=randomBytes(16).toString('hex'),fields=()=>({':h':S(hashPw(password,salt)),':s':S(salt),':v':N(now),':z':N(0)}),SET='SET pw=:h, salt=:s, ver=:v, fails=:z, lockUntil=:z';
 if(route==='signup'){const taken=json(409,{error:'Account already exists. Sign in or use Forgot password'});
  if((await get(id))?.pw)return taken;
  if(mail!==OWNER&&await hit('users',3e8)>MAX_USERS)return json(403,{error:'This app is full'});
  try{await update(id,SET,fields(),'attribute_not_exists(pw)')}catch(x){if(failed(x))return taken;throw x}
  return json(200,{token:token(mail,now)})}
 if(route==='password'){let u;
  try{u=(await update(id,'ADD tries :one',{':one':N(1),':n':N(now),':max':N(5)},'codeExp > :n AND tries < :max')).Attributes}catch(x){if(failed(x))return json(401,{error:'Code expired. Ask for a new one'});throw x}
  if(!same(u.code.S,sha(String(code))))return json(401,{error:'Wrong code'});
  await update(id,SET+' REMOVE code, codeExp',fields());return json(200,{token:token(mail,now)})}
 if(route==='login'){const u=await get(id);
  if(!u?.pw)return json(401,{error:'Wrong email or password'});
  if(+(u.lockUntil?.N??0)>now)return json(429,{error:'Too many tries. Wait 15 minutes or reset'});
  if(!same(u.pw.S,hashPw(password,u.salt.S))){const a=(await update(id,'ADD fails :one',{':one':N(1)})).Attributes;
   if(+a.fails.N>=5)await update(id,'SET lockUntil=:l, fails=:z',{':l':N(now+9e5),':z':N(0)});return json(401,{error:'Wrong email or password'})}
  await update(id,'SET fails=:z',{':z':N(0)});return json(200,{token:token(mail,+u.ver.N)})}
 return json(404)}
const types={'.html':'text/html; charset=utf-8','.js':'text/javascript','.css':'text/css','.png':'image/png','.csv':'text/csv','.xlsx':'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet','.webmanifest':'application/manifest+json'};
async function hit(name,ttl){const r=await update('rl#'+name,'SET expires=if_not_exists(expires,:t) ADD n :one',{':one':N(1),':t':N(Math.floor(Date.now()/1000)+ttl)});return +r.Attributes.n.N}
const validData=d=>d&&typeof d==='object'&&Number.isFinite(d.commute)&&Number.isFinite(d.lunch)&&d.months&&typeof d.months==='object'&&Object.values(d.months).every(m=>m&&Array.isArray(m.tx)&&m.tx.every(t=>Number.isFinite(t.amt)&&t.amt>=0&&t.amt<1e7&&String(t.note).length<=200));
const ec=createECDH('prime256v1');ec.setPrivateKey(createHash('sha256').update(SECRET+'vapid').digest());
const pub=ec.getPublicKey(),b64=v=>Buffer.from(v).toString('base64url');
const vapid=createPrivateKey({format:'jwk',key:{kty:'EC',crv:'P-256',d:b64(ec.getPrivateKey()),x:b64(pub.subarray(1,33)),y:b64(pub.subarray(33))}});
const pushHost=u=>{try{const x=new URL(u);return x.protocol==='https:'&&/(^|\.)(fcm\.googleapis\.com|push\.services\.mozilla\.com|notify\.windows\.com|push\.apple\.com)$/.test(x.hostname)}catch{return false}};
async function remind(){let ExclusiveStartKey;do{const r=await db.send(new ScanCommand({TableName,FilterExpression:'attribute_exists(sub)',ExclusiveStartKey}));ExclusiveStartKey=r.LastEvaluatedKey;
 for(const u of r.Items){try{const url=u.sub.S,body=b64('{"typ":"JWT","alg":"ES256"}')+'.'+b64(JSON.stringify({aud:new URL(url).origin,exp:Math.floor(Date.now()/1000)+3600,sub:'mailto:'+OWNER}));
  const sig=b64(ecSign('sha256',Buffer.from(body),{key:vapid,dsaEncoding:'ieee-p1363'}));
  const res=await fetch(url,{method:'POST',headers:{TTL:'3600',authorization:`vapid t=${body}.${sig}, k=${b64(pub)}`},signal:AbortSignal.timeout(3000)});
  if(res.status===404||res.status===410)await db.send(new UpdateItemCommand({TableName,Key:{id:u.id},UpdateExpression:'REMOVE sub'}))}catch(x){console.error('push',x.name)}}}while(ExclusiveStartKey)}
async function account(who,{action,endpoint,current='',password=''}){const id='user#'+who;
 if(action==='key')return json(200,{key:b64(pub)});
 if(action==='subscribe'){if(!pushHost(endpoint))return json(400,{error:'Reminders are not supported on this browser'});await update(id,'SET sub=:s',{':s':S(endpoint)});return json(200)}
 if(action==='unsubscribe'){await db.send(new UpdateItemCommand({TableName,Key:{id:S(id)},UpdateExpression:'REMOVE sub'}));return json(200)}
 const u=await get(id);if(!same(u.pw.S,hashPw(String(current),u.salt.S)))return json(400,{error:'Current password is wrong'});
 if(action==='password'){if(String(password).length<8||String(password).length>100)return json(400,{error:'New password needs 8 to 100 characters'});
  const salt=randomBytes(16).toString('hex'),v=Date.now();await update(id,'SET pw=:h, salt=:s, ver=:v',{':h':S(hashPw(password,salt)),':s':S(salt),':v':N(v)});return json(200,{token:token(who,v)})}
 if(action==='delete'){for(const k of['data#'+who,...(who===OWNER?['me']:[]),id])await db.send(new DeleteItemCommand({TableName,Key:{id:S(k)}}));return json(200)}
 return json(400)}
export const handler=async e=>{try{if(e.source==='aws.events')return await remind();return await route(e)}catch(x){if(x instanceof SyntaxError)return json(400);console.error(x.name,x.message);return json(x.name==='ProvisionedThroughputExceededException'?429:500,{error:'Please try again shortly'})}};
async function route(e){
 if(!same(e.headers['x-origin']??'',ORIGIN))return json(403);
 if((e.body?.length??0)>400000)return json(413,{error:'Too large'});
 if(e.rawPath.startsWith('/api/')){const ip=e.headers['x-viewer-ip']??e.requestContext.http.sourceIp,isAuth=e.rawPath.startsWith('/api/auth/');
  if(await hit((isAuth?'a#':'s#')+ip+'#'+Math.floor(Date.now()/6e4),120)>(isAuth?10:60))return json(429,{error:'Too many requests. Wait a minute'})}
 const method=e.requestContext.http.method,p=e.rawPath,body=()=>JSON.parse((e.isBase64Encoded?Buffer.from(e.body,'base64').toString():e.body)||'{}');
 if(p.startsWith('/api/auth/')&&method==='POST')return auth(p.slice(10),body());
 if(p==='/api/account'&&method==='POST'){const who=await authed(e.headers['x-token']);return who?account(who,body()):json(401)}
 if(p==='/api/state'){
  const who=await authed(e.headers['x-token']);if(!who)return json(401);
  const id='data#'+who;
  if(method==='GET'){const Item=await get(id)??(who===OWNER?await get('me'):undefined);return json(200,Item?{data:JSON.parse(Item.data.S),rev:+Item.rev.N}:{data:who===OWNER?null:{commute:250,lunch:90,months:{},blank:true},rev:0})}
  if(method==='PUT'){const{data,rev}=body();
   if(!validData(data)||!Number.isInteger(rev))return json(400);
   try{await db.send(new PutItemCommand({TableName,Item:{id:S(id),data:S(JSON.stringify(data)),rev:N(rev+1)},ConditionExpression:'attribute_not_exists(id) OR rev = :r',ExpressionAttributeValues:{':r':N(rev)}}))}
   catch(x){if(failed(x))return json(409);throw x}
   return json(200,{rev:rev+1})}
  return json(405)}
 const file=path.join(root,p==='/'?'index.html':p);
 if(!file.startsWith(root+path.sep))return json(404);
 try{return{statusCode:200,headers:{...SAFE,'content-type':types[path.extname(file)]??'application/octet-stream','cache-control':p.startsWith('/assets/')?'max-age=31536000':'no-cache'},body:(await readFile(file)).toString('base64'),isBase64Encoded:true}}
 catch{return json(404)}
};
