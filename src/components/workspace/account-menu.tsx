import {useEffect,useState} from 'react';
import {Link} from '@tanstack/react-router';
import {Github,LogOut,Settings,Gauge} from 'lucide-react';
import {Button} from '@/components/ui/button';
import {Dialog,DialogContent,DialogHeader,DialogTitle,DialogDescription} from '@/components/ui/dialog';
import {DropdownMenu,DropdownMenuContent,DropdownMenuItem,DropdownMenuLabel,DropdownMenuSeparator,DropdownMenuTrigger} from '@/components/ui/dropdown-menu';
import {supabase} from '@/integrations/supabase/client';
import {useSession} from './session';
import {AuthForm} from './auth-form';
import {GithubSync,githubStatus} from './github-sync';
import {FREE_DAILY_SCANS} from '@/lib/workspace/plans';
import {UpgradeDialog} from './upgrade';
export {FREE_DAILY_SCANS};
export function AccountMenu(){
 const {user}=useSession();const [login,setLogin]=useState(false);const [repo,setRepo]=useState(false);const [up,setUp]=useState(false);const [scans,setScans]=useState<number|null>(null);const [gh,setGh]=useState<{repo:string;verified:boolean}>({repo:'',verified:false});
 useEffect(()=>{if(user)setLogin(false)},[user]);
 async function refresh(){if(!user)return;setGh(githubStatus(user.id));const start=new Date();start.setUTCHours(0,0,0,0);const r=await supabase.from('meals').select('id',{count:'exact',head:true}).gte('created_at',start.toISOString());setScans(r.error?null:r.count??0)}
 if(!user)return <><Button size="sm" className="rounded-full px-4" onClick={()=>setLogin(true)}>Log in</Button><Dialog open={login} onOpenChange={setLogin}><DialogContent className="max-w-sm"><DialogHeader><DialogTitle className="text-center text-2xl font-medium">Log in or sign up</DialogTitle><DialogDescription className="text-center">Your chats, memory and meals stay private to your account.</DialogDescription></DialogHeader><AuthForm onDone={()=>setLogin(false)}/></DialogContent></Dialog></>;
 const email=user.email??'Account';
 return <><DropdownMenu onOpenChange={o=>{if(o)void refresh()}}><DropdownMenuTrigger asChild><Button variant="outline" size="sm" className="max-w-48 gap-2 rounded-full pl-1 pr-3" aria-label="Account menu"><span className="flex size-6 shrink-0 items-center justify-center rounded-full bg-secondary text-xs">{email.slice(0,1).toUpperCase()}</span><span className="hidden truncate sm:inline">{email}</span></Button></DropdownMenuTrigger><DropdownMenuContent align="end" className="w-64">
  <DropdownMenuLabel className="truncate font-normal text-muted-foreground">{email}</DropdownMenuLabel><DropdownMenuSeparator/>
  <div className="flex items-center gap-2 px-2 py-1.5 text-sm"><Gauge className="size-4"/>Free plan<span className="ml-auto text-xs text-muted-foreground">{scans===null?'…':`${scans}/${FREE_DAILY_SCANS} scans today`}</span></div>
  <div className="flex items-center gap-2 px-2 py-1.5 text-sm"><Github className="size-4"/><span className="truncate">{gh.repo||'No repository'}</span><span className={`ml-auto rounded-full px-2 py-0.5 text-xs ${gh.verified?'bg-green-600/15 text-green-700 dark:text-green-400':'bg-secondary text-muted-foreground'}`}>{gh.verified?'Connected':'Not connected'}</span></div>
  <DropdownMenuItem onSelect={()=>setUp(true)}><Gauge/>Pricing & Upgrade</DropdownMenuItem><DropdownMenuItem onSelect={()=>setRepo(true)}><Github/>Connect GitHub Repo</DropdownMenuItem><DropdownMenuSeparator/>
  <DropdownMenuItem asChild><Link to="/settings"><Settings/>Settings / Connectors</Link></DropdownMenuItem>
  <DropdownMenuItem onSelect={async()=>{await supabase.auth.signOut();window.location.assign('/')}}><LogOut/>Log out</DropdownMenuItem>
 </DropdownMenuContent></DropdownMenu><Dialog open={repo} onOpenChange={o=>{setRepo(o);if(!o)setGh(githubStatus(user.id))}}><DialogContent className="max-h-[85dvh] max-w-md overflow-y-auto"><DialogHeader><DialogTitle>Connect GitHub Repo</DialogTitle><DialogDescription>Choose a repository and sync your memory in one click.</DialogDescription></DialogHeader><GithubSync/></DialogContent></Dialog><UpgradeDialog open={up} onOpenChange={setUp}/></>;
}
