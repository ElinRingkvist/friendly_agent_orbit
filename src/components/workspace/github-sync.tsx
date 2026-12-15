import {useEffect,useRef,useState} from 'react';
import {CheckCircle2,ExternalLink,Github,Upload} from 'lucide-react';
import {Button} from '@/components/ui/button';
import {Input} from '@/components/ui/input';
import {supabase} from '@/integrations/supabase/client';
import {repositoryTarget} from '@/lib/workspace/local-connectors';
import {useSession} from './session';
const key=(id:string)=>`workspace:github-sync:${id}`;
const OPEN_SOURCE_URL='https://github.com/ElinRingkvist/friendly_agent_orbit?tab=License-1-ov-file';
function OpenSourceLink(){return <a className="inline-flex items-center gap-1.5 text-xs underline underline-offset-4" href={OPEN_SOURCE_URL} target="_blank" rel="noopener noreferrer"><ExternalLink className="size-3.5"/>Open-source AGPL-3.0 repository</a>;}
export function githubStatus(id:string):{repo:string;verified:boolean}{try{const s=JSON.parse(localStorage.getItem(key(id))??'{}');return {repo:typeof s.repo==='string'?s.repo:'',verified:s.verified===true}}catch{return {repo:'',verified:false}}}
function b64(text:string){const bytes=new TextEncoder().encode(text);let bin='';bytes.forEach(b=>{bin+=String.fromCharCode(b)});return btoa(bin);}
export function GithubSync(){
 const {user}=useSession();const [repo,setRepo]=useState('');const [token,setToken]=useState('');const [busy,setBusy]=useState(false);const [msg,setMsg]=useState('');const [err,setErr]=useState('');const [verified,setVerified]=useState(false);const [lastSync,setLastSync]=useState('');
 const [repositories,setRepositories]=useState<string[]>([]);const [listing,setListing]=useState(false);const [listMessage,setListMessage]=useState('');const [listError,setListError]=useState('');const [showChoices,setShowChoices]=useState(false);const loadedToken=useRef('');const listingRequest=useRef<AbortController|null>(null);
 useEffect(()=>{listingRequest.current?.abort();loadedToken.current='';setRepositories([]);setListing(false);setListMessage('');setListError('');setShowChoices(false);return()=>listingRequest.current?.abort()},[user?.id]);
 useEffect(()=>{setMsg('');setErr('');if(!user){setRepo('');setToken('');setVerified(false);setLastSync('');return}try{const s=JSON.parse(localStorage.getItem(key(user.id))??'{}');setRepo(typeof s.repo==='string'?s.repo:'');setToken(typeof s.token==='string'?s.token:'');setVerified(s.verified===true);setLastSync(typeof s.lastSync==='string'?s.lastSync:'')}catch{setRepo('');setToken('')}},[user]);
 if(!user)return <section className="space-y-2 rounded-lg border p-3"><h2 className="flex items-center gap-2 text-sm font-medium"><Github className="size-4"/>GitHub Repository Sync</h2><p className="text-xs text-muted-foreground">Sign in to connect a repository.</p><OpenSourceLink/></section>;
 const uid=user.id;
 async function listRepositories(){
  const accessToken=token.trim();if(!accessToken||busy||listingRequest.current||loadedToken.current===accessToken)return;
  const controller=new AbortController();listingRequest.current=controller;setListing(true);setListMessage('');setListError('');setShowChoices(true);
  try{const names:string[]=[];
   for(let page=1;;page++){
    const response=await fetch(`https://api.github.com/user/repos?per_page=100&page=${page}&sort=full_name&affiliation=owner,collaborator,organization_member`,{signal:controller.signal,headers:{Accept:'application/vnd.github+json',Authorization:`Bearer ${accessToken}`,'X-GitHub-Api-Version':'2022-11-28'}});
    if(!response.ok)throw new Error(response.status===401?'Your GitHub token is invalid or expired.':response.status===403?'GitHub could not list repositories. Check token access or try again later.':`GitHub returned ${response.status}. Try again later.`);
    const data:unknown=await response.json();if(!Array.isArray(data))throw new Error('GitHub returned an unexpected repository list.');
    for(const item of data){if(typeof item?.full_name==='string'&&!item.archived&&!item.disabled&&item.permissions?.push!==false){try{names.push(repositoryTarget(item.full_name))}catch{/* Ignore invalid repository names. */}}}
    if(data.length<100)break;
   }
   if(controller.signal.aborted)return;const unique=[...new Set(names)].sort();setRepositories(unique);loadedToken.current=accessToken;setListMessage(unique.length?'Choose a repository below, or enter one manually.':'No writable repositories found. Check which repositories your token can access, or enter one manually.');
  }catch(e){if(!controller.signal.aborted)setListError(e instanceof Error?e.message:'Repositories could not be loaded. You can still enter one manually.')}
  finally{if(listingRequest.current===controller){listingRequest.current=null;setListing(false)}}
 }
 async function push(){setBusy(true);setErr('');setMsg('');try{const target=repositoryTarget(repo);if(!token.trim())throw new Error('Add a Personal Access Token with contents write access.');
  const records:Array<{data:unknown}>=[];
  for(let offset=0;;){const page=await supabase.from('workspace_records').select('id,data,created_at').eq('entity','MemoryNote').eq('owner_id',uid).order('created_at').order('id').range(offset,offset+499);if(page.error)throw new Error('Memory could not be loaded. Nothing was pushed.');if(!page.data?.length)break;records.push(...page.data);offset+=page.data.length;}
  if(!records.length)throw new Error('Add a memory note before syncing. Your existing GitHub file was left unchanged.');
  const body=['# bio_learnings','',...records.map(r=>{const d=r.data as {title?:string;kind?:string;content?:string;tags?:string[]};return `## ${d.title||'Untitled'}\n\n_${d.kind??'fact'}${d.tags?.length?` · ${d.tags.join(', ')}`:''}_\n\n${d.content??''}\n`})].join('\n');
  const url=`https://api.github.com/repos/${target}/contents/bio_learnings.md`;const headers={Accept:'application/vnd.github+json',Authorization:`Bearer ${token.trim()}`,'X-GitHub-Api-Version':'2022-11-28'};
  const existing=await fetch(url,{headers});let sha:string|undefined;if(existing.ok)sha=(await existing.json()).sha;else if(existing.status!==404)throw new Error(`GitHub returned ${existing.status}. Check the repository and token.`);
  const res=await fetch(url,{method:'PUT',headers,body:JSON.stringify({message:'Sync bio_learnings.md',content:b64(body),...(sha?{sha}:{})})});
  if(!res.ok)throw new Error(res.status===409?'The file changed on GitHub. Try syncing again.':res.status===401?'Your GitHub token is invalid or expired. Create a new token and try again.':res.status===403||res.status===404?'Check that your token has Contents: Read and write access to this repository.':`GitHub returned ${res.status}. Try again later.`);
  const syncedAt=new Date().toISOString();setRepo(target);setVerified(true);setLastSync(syncedAt);setMsg(`Synced ${records.length} memory notes to ${target}.`);
  localStorage.setItem(key(uid),JSON.stringify({repo:target,token:token.trim(),verified:true,lastSync:syncedAt}));}catch(e){setErr(e instanceof Error?e.message:'Push failed.')}finally{setBusy(false)}}
 return <section className="space-y-3 rounded-lg border p-3"><h2 className="flex items-center gap-2 text-sm font-medium"><Github className="size-4 shrink-0"/>GitHub Repository Sync{verified&&<span className="ml-auto inline-flex items-center gap-1 rounded-full bg-secondary px-2 py-0.5 text-xs"><CheckCircle2 className="size-3"/>Connected</span>}</h2>
 <p className="text-xs text-muted-foreground">Paste your token to choose from your repositories, or enter a repository manually. One click saves and syncs your memory as bio_learnings.md.</p>
 <label className="block space-y-1 text-sm"><span>GitHub Personal Access Token</span><Input aria-label="GitHub Personal Access Token" type="password" autoComplete="off" placeholder="Required to push to GitHub" value={token} disabled={busy} onBlur={()=>void listRepositories()} onChange={e=>{listingRequest.current?.abort();listingRequest.current=null;loadedToken.current='';setRepositories([]);setListing(false);setListMessage('');setListError('');setToken(e.target.value);setVerified(false);setMsg('');setErr('')}}/></label>
 <details className="text-xs text-muted-foreground"><summary className="cursor-pointer">Need a GitHub token?</summary><p className="pt-2">Create a fine-grained token, select your repository, and allow Contents: Read and write. Paste it above.</p><a href="https://github.com/settings/personal-access-tokens/new" target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 pt-2 underline underline-offset-4">Create token on GitHub<ExternalLink className="size-3"/></a></details>
 <label className="block space-y-1 text-sm"><span>Repository URL or owner/repo</span><Input aria-label="Sync repository" placeholder="Choose a repository or enter owner/repo" value={repo} disabled={busy} onFocus={()=>{setShowChoices(true);void listRepositories()}} onChange={e=>{setRepo(e.target.value);setShowChoices(true);setVerified(false);setLastSync('');setMsg('');setErr('')}}/></label>
 {listing&&<p role="status" className="text-xs text-muted-foreground">Loading repositories…</p>}
 {listMessage&&showChoices&&<p className="text-xs text-muted-foreground">{listMessage}</p>}
 {listError&&<p role="alert" className="text-xs text-destructive">{listError} You can enter a repository manually.</p>}
 {showChoices&&repositories.length>0&&<ul aria-label="Available repositories" className="max-h-40 overflow-y-auto rounded-md border">{repositories.filter(name=>name.toLowerCase().includes(repo.trim().replace(/^https:\/\/github\.com\//,'').toLowerCase())).map(name=><li key={name}><Button variant="ghost" className="w-full justify-start rounded-none text-left" disabled={busy} onClick={()=>{setRepo(name);setShowChoices(false);setVerified(false);setLastSync('');setMsg('');setErr('')}}><span className="truncate">{name}</span></Button></li>)}</ul>}
 <p className="text-xs text-muted-foreground">The token is saved only in this browser and sent only to GitHub. Anyone using this device can read it. Syncing sends your memory notes to the repository; public repositories make them public.</p>
 <Button className="w-full" onClick={()=>void push()} disabled={busy||!repo.trim()||!token.trim()}><Upload/>{busy?'Syncing…':'Push bio_learnings.md to GitHub'}</Button>
 {lastSync&&<p className="text-xs text-muted-foreground">Last synced: {new Date(lastSync).toLocaleString()}</p>}
 {verified&&<div className="flex flex-wrap gap-3 text-xs"><a href={`https://github.com/${repo}/blob/HEAD/bio_learnings.md`} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 underline underline-offset-4">View synced file<ExternalLink className="size-3"/></a><a href={`https://github.com/${repo}/issues/new`} target="_blank" rel="noopener noreferrer" className="underline underline-offset-4">Open issue draft</a></div>}
 {err&&<p role="alert" className="text-sm text-destructive">{err}</p>}{msg&&<p role="status" className="text-sm">{msg}</p>}<OpenSourceLink/></section>;
}
