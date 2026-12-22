// node eyes.mjs <eye.mjs> <twin|-> <page...> : two at a time, one summary line each
import {execFile} from 'node:child_process';const [eye,twin,...pages]=process.argv.slice(2);
const one=(p)=>new Promise(r=>execFile(process.execPath,[eye,p,'--ledger','none.json',...(twin==='-'?[]:['--twin',twin])],{timeout:60000,maxBuffer:9e6},(e,o,x)=>{try{const j=JSON.parse(o);console.log(p.split(/[\\/]/).slice(-3,-1).join('/'),'faults',j.faults.length,j.faults.slice(0,4),'twin',j.twin?.survived,Object.keys(j.tells),j.facts.opening,'|',j.facts.runningOrder.join(' > '))}catch{console.log(p,'FAILED',String(x).slice(0,300))}r()}));
const q=[...pages];await Promise.all([0,1].map(async()=>{while(q.length)await one(q.shift())}));
