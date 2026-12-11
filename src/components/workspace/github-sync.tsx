import {useEffect,useState} from 'react';
import {ExternalLink,Github,Upload} from 'lucide-react';
import {Button} from '@/components/ui/button';
import {Input} from '@/components/ui/input';
import {supabase} from '@/integrations/supabase/client';
import {repositoryTarget} from '@/lib/workspace/local-connectors';
import {useSession} from './session';
const key=(id:string)=>`workspace:github-sync:${id}`;
const OPEN_SOURCE_URL='https://github.com/ElinRingkvist/friendly_agent_orbit?tab=License-1-ov-file';
function OpenSourceLink(){return <a className="inline-flex items-center gap-1.5 text-xs underline underline-offset-4" href={OPEN_SOURCE_URL} target="_blank" rel="noopener noreferrer"><ExternalLink className="size-3.5"/>Open-source AGPL-3.0 repository</a>;}
function b64(text:string){const bytes=new TextEncoder().encode(text);let bin='';bytes.forEach(b=>{bin+=String.fromCharCode(b)});return btoa(bin);}
export function GithubSync(){
 const {user}=useSession();const [repo,setRepo]=useState('');const [token,setToken]=useState('');const [busy,setBusy]=useState(false);const [msg,setMsg]=useState('');const [err,setErr]=useState('');
 useEffect(()=>{setMsg('');setErr('');if(!user){setRepo('');setToken('');return}try{const s=JSON.parse(localStorage.getItem(key(user.id))??'{}');setRepo(typeof s.repo==='string'?s.repo:'');setToken(typeof s.token==='string'?s.token:'')}catch{setRepo('');setToken('')}},[user]);
 if(!user)return <section className="space-y-2 rounded-lg border p-3"><h2 className="flex items-center gap-2 text-sm font-medium"><Github className="size-4"/>GitHub Repository Sync</h2><p className="text-xs text-muted-foreground">Sign in to connect a repository.</p><OpenSourceLink/></section>;
 const uid=user.id;
 function save(){try{const target=repositoryTarget(repo);localStorage.setItem(key(uid),JSON.stringify({repo:target,token:token.trim()}));setRepo(target);setErr('');setMsg('Saved on this device only.')}catch(e){setMsg('');setErr(e instanceof Error?e.message:'Invalid repository.')}}
 async function push(){setBusy(true);setErr('');setMsg('');try{const target=repositoryTarget(repo);if(!token.trim())throw new Error('Add a Personal Access Token with contents write access.');
  const notes=await supabase.from('workspace_records').select('data,created_at').eq('entity','MemoryNote').eq('owner_id',uid).order('created_at');if(notes.error)throw new Error('Memory could not be loaded.');
  const body=['# bio_learnings','',...(notes.data??[]).map(r=>{const d=r.data as {title?:string;kind?:string;content?:string;tags?:string[]};return `## ${d.title||'Untitled'}\n\n_${d.kind??'fact'}${d.tags?.length?` · ${d.tags.join(', ')}`:''}_\n\n${d.content??''}\n`})].join('\n');
  const url=`https://api.github.com/repos/${target}/contents/bio_learnings.md`;const headers={Accept:'application/vnd.github+json',Authorization:`Bearer ${token.trim()}`,'X-GitHub-Api-Version':'2022-11-28'};
  const existing=await fetch(url,{headers});let sha:string|undefined;if(existing.ok)sha=(await existing.json()).sha;else if(existing.status!==404)throw new Error(`GitHub returned ${existing.status}. Check the repository and token.`);
  const res=await fetch(url,{method:'PUT',headers,body:JSON.stringify({message:'Sync bio_learnings.md',content:b64(body),...(sha?{sha}:{})})});
  if(!res.ok)throw new Error(`GitHub returned ${res.status}. Check the token's repository permissions.`);setMsg(`Pushed ${notes.data?.length??0} memory notes to ${target}.`)}catch(e){setErr(e instanceof Error?e.message:'Push failed.')}finally{setBusy(false)}}
 return <section className="space-y-3 rounded-lg border p-3"><h2 className="flex items-center gap-2 text-sm font-medium"><Github className="size-4"/>GitHub Repository Sync</h2><Input aria-label="Sync repository" placeholder="username/repo" value={repo} onChange={e=>setRepo(e.target.value)}/><Input aria-label="GitHub Personal Access Token" type="password" autoComplete="off" placeholder="Personal Access Token (optional)" value={token} onChange={e=>setToken(e.target.value)}/><p className="text-xs text-muted-foreground">The token stays in this browser and is sent only to GitHub. Anyone using this device can read it.</p><div className="flex flex-wrap gap-2"><Button variant="outline" size="sm" onClick={save}>Save</Button><Button size="sm" onClick={()=>void push()} disabled={busy||!repo}><Upload/>{busy?'Pushing…':'Push bio_learnings.md to GitHub'}</Button></div>{err&&<p role="alert" className="text-sm text-destructive">{err}</p>}{msg&&<p role="status" className="text-sm">{msg}</p>}<OpenSourceLink/></section>;
}
