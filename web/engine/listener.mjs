import * as ort from './ort.wasm.bundle.min.mjs';
ort.env.wasm.numThreads=1;
ort.env.wasm.wasmPaths=new URL('./',import.meta.url).href;
let model,io,labels;
export async function init(){
 if(model)return;
 const read=async name=>{
  const res=await fetch(new URL(name,import.meta.url));
  if(!res.ok)throw new Error('Cannot read '+name);
  return res
 };
 io=await (await read('model-io.json')).json();
 labels=[];
 for(const row of (await (await read('tokens.txt')).text()).trim().split(/\r?\n/)){
  const [sound,id]=row.split(' ');labels[Number(id)]=sound
 }
 const binary=await (await read('model.int8.onnx')).arrayBuffer();
 if(binary.byteLength!==72705392)throw new Error('Incomplete model');
 model=await ort.InferenceSession.create(binary,{executionProviders:['wasm'],graphOptimizationLevel:'all'});
}
// 16 kHz mono, Kaldi-compatible 80-band log mel features.
const range=(n,fn)=>Array.from({length:n},(_,i)=>fn(i));
const windowFn=range(400,i=>(.5-.5*Math.cos(2*Math.PI*i/399))**.85);
const mel=f=>Math.log1p(f/700);
const filters=range(80,m=>{
 const weights=[];
 for(let j=1;j<256;j++){
  const x=(mel(j*16000/512)-mel(20))*81/(mel(8000)-mel(20));
  const w=1-Math.abs(x-m-1);
  if(w>0)weights.push([j,w])
 }
 return weights
});
const rev=range(512,x=>parseInt(x.toString(2).padStart(9,'0').split('').reverse().join(''),2));
const cos=range(256,i=>Math.cos(-2*Math.PI*i/512)),sin=range(256,i=>Math.sin(-2*Math.PI*i/512));
function features(samples){
 const frames=Math.floor(samples.length/160),out=new Float32Array(frames*80);
 const re=new Float64Array(512),im=new Float64Array(512);
 for(let t=0;t<frames;t++){
  const start=t*160-120;
  let sum=0;
  for(let j=0;j<400;j++)sum+=samples[start+j]||0;
  let last=(samples[start]||0)-sum/400;
  re.fill(0);im.fill(0);
  for(let j=0;j<400;j++){
   const v=(samples[start+j]||0)-sum/400;
   re[rev[j]]=(v-.97*last)*windowFn[j];last=v
  }
  for(let h=1;h<512;h*=2){
   for(let off=0;off<512;off+=2*h)for(let j=0;j<h;j++){
    const a=off+j,b=a+h,k=j*256/h;
    const x=cos[k]*re[b]-sin[k]*im[b],y=sin[k]*re[b]+cos[k]*im[b];
    re[b]=re[a]-x;im[b]=im[a]-y;re[a]+=x;im[a]+=y
   }
  }
  for(let j=0;j<256;j++)re[j]=re[j]**2+im[j]**2;
  for(let m=0;m<80;m++){
   let e=0;for(const [j,w] of filters[m])e+=re[j]*w;
   out[t*80+m]=Math.log(Math.max(1.1920929e-7,e))
  }
 }
 return out
}
export async function transcribe(pcm,shift=0){
 await init();
 const lead=3200-shift,signal=new Float32Array(lead+pcm.length+16000);
 signal.set(pcm,lead);
 const x=features(signal);
 const {chunkFrames,chunkShift,featureDim,vocabSize,states,blankId}=io;
 const feed={};
 for(const s of states){
  const buffer=s.dtype==='int64'?BigInt64Array:Float32Array;
  feed[s.input]=new ort.Tensor(s.dtype,new buffer(s.shape.reduce((a,b)=>a*b)),s.shape)
 }
 const tokens=[];
 let last=blankId;
 for(let offset=0;offset+chunkFrames*featureDim<=x.length;offset+=chunkShift*featureDim){
  feed.x=new ort.Tensor('float32',x.subarray(offset,offset+chunkFrames*featureDim),[1,chunkFrames,featureDim]);
  const result=await model.run(feed);
  for(const s of states)feed[s.input]=result[s.output];
  const scores=result[io.logProbOutput].data;
  for(let i=0;i<scores.length;i+=vocabSize){
   let best=0;
   for(let j=1;j<vocabSize;j++)if(scores[i+j]>scores[i+best])best=j;
   const p=Math.exp(scores[i+best]);
   if(best!==blankId){
    const t=offset/featureDim*.01+i/vocabSize*.04-lead/16000;
    if(best!==last)tokens.push({s:labels[best],t,p});
    else tokens.at(-1).p=Math.max(tokens.at(-1).p,p)
   }
   last=best
  }
 }
 return tokens
}
// Short recordings are sensitive to the alignment of the first 40 ms frame.
// Check staggered frame origins and abstain if no two runs support the onset.
async function shortTake(pcm){
 const runs=[];
 for(const shift of [0,240,560]){
  const tokens=await transcribe(pcm,shift);
  const onset=tokens.find(t=>/[ءبتثجحخدذرزسشصضطظعغفقكلمنهوي]/.test(t.s));
  if(onset&&onset.p>.45)runs.push({tokens,onset})
 }
 const agreed=runs.filter(a=>runs.some(b=>a!==b&&a.onset.s[0]===b.onset.s[0]));
 return agreed.sort((a,b)=>b.onset.p-a.onset.p)[0]?.tokens||[]
}
if(typeof WorkerGlobalScope!=='undefined'&&self instanceof WorkerGlobalScope){
 self.onmessage=async({data:{id,pcm,short}})=>{
  try{const tokens=short&&pcm.length<80000?await shortTake(pcm):await transcribe(pcm);self.postMessage({id,tokens})}
  catch(e){self.postMessage({id,error:e.message})}
 }
}
