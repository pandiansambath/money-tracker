import {DynamoDBClient,GetItemCommand,PutItemCommand} from '@aws-sdk/client-dynamodb';
import {readFile} from 'node:fs/promises'; import {timingSafeEqual,createHash} from 'node:crypto'; import path from 'node:path';
const db=new DynamoDBClient({}),TableName=process.env.TABLE,root=path.resolve('public');
const hash=v=>createHash('sha256').update(v).digest();
const json=(statusCode,o)=>({statusCode,headers:{'content-type':'application/json','cache-control':'no-store'},body:JSON.stringify(o)});
const types={'.html':'text/html; charset=utf-8','.js':'text/javascript','.css':'text/css','.png':'image/png','.webmanifest':'application/manifest+json'};
export const handler=async e=>{
 const method=e.requestContext.http.method,p=e.rawPath;
 if(p==='/api/state'){
  if(!timingSafeEqual(hash(e.headers['x-key']??''),hash(process.env.APP_KEY)))return json(401,{});
  if(method==='GET'){const{Item}=await db.send(new GetItemCommand({TableName,Key:{id:{S:'me'}},ConsistentRead:true}));
   return json(200,Item?{data:JSON.parse(Item.data.S),rev:+Item.rev.N}:{data:null,rev:0})}
  if(method==='PUT'){const{data,rev}=JSON.parse(e.isBase64Encoded?Buffer.from(e.body,'base64').toString():e.body);
   try{await db.send(new PutItemCommand({TableName,Item:{id:{S:'me'},data:{S:JSON.stringify(data)},rev:{N:String(rev+1)}},
    ConditionExpression:'attribute_not_exists(id) OR rev = :r',ExpressionAttributeValues:{':r':{N:String(rev)}}}))}
   catch(x){if(x.name==='ConditionalCheckFailedException')return json(409,{});throw x}
   return json(200,{rev:rev+1})}
  return json(405,{});
 }
 const file=path.join(root,p==='/'?'index.html':p);
 if(!file.startsWith(root+path.sep))return json(404,{});
 try{return{statusCode:200,headers:{'content-type':types[path.extname(file)]??'application/octet-stream','cache-control':p.startsWith('/assets/')?'max-age=31536000':'no-cache'},body:(await readFile(file)).toString('base64'),isBase64Encoded:true}}
 catch{return json(404,{})}
};
