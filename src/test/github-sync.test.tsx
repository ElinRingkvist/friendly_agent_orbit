import {afterEach,beforeEach,describe,expect,it,vi} from 'vitest';
import {cleanup,fireEvent,render,screen,waitFor} from '@testing-library/react';
import {GithubSync} from '@/components/workspace/github-sync';
const {range,query,user}=vi.hoisted(()=>{const range=vi.fn();const query={select:vi.fn(),eq:vi.fn(),order:vi.fn(),range};return {range,query,user:{id:'sync-test'}}});
vi.mock('@/components/workspace/session',()=>({useSession:()=>({user})}));
vi.mock('@/integrations/supabase/client',()=>({supabase:{from:()=>query}}));
beforeEach(()=>{localStorage.clear();vi.clearAllMocks();query.select.mockReturnValue(query);query.eq.mockReturnValue(query);query.order.mockReturnValue(query)});
afterEach(()=>{cleanup();vi.unstubAllGlobals()});
function setup(){render(<GithubSync/>);fireEvent.change(screen.getByLabelText('Sync repository'),{target:{value:'https://github.com/example/memory'}});fireEvent.change(screen.getByLabelText('GitHub Personal Access Token'),{target:{value:'test-only-token'}});fireEvent.click(screen.getByRole('button',{name:'Push bio_learnings.md to GitHub'}))}
describe('GitHub memory sync',()=>{
 it('saves and pushes all pages in one action, including the existing SHA',async()=>{
 range.mockResolvedValueOnce({data:[{data:{title:'First',content:'One'}}]}).mockResolvedValueOnce({data:[{data:{title:'Second',content:'Two'}}]}).mockResolvedValueOnce({data:[]});
 const request=vi.fn().mockResolvedValueOnce({ok:true,json:async()=>({sha:'existing-sha'})}).mockResolvedValueOnce({ok:true});vi.stubGlobal('fetch',request);setup();
 await screen.findByText('Synced 2 memory notes to example/memory.');
 expect(range.mock.calls).toEqual([[0,499],[1,500],[2,501]]);expect(query.eq).toHaveBeenCalledWith('owner_id','sync-test');
 expect(request.mock.calls.every(([url])=>url==='https://api.github.com/repos/example/memory/contents/bio_learnings.md')).toBe(true);
 const put=request.mock.calls[1]?.[1];expect(put.method).toBe('PUT');const payload=JSON.parse(put.body);expect(payload.sha).toBe('existing-sha');expect(atob(payload.content)).toContain('## Second');
 expect(JSON.parse(localStorage.getItem('workspace:github-sync:sync-test')??'{}')).toMatchObject({repo:'example/memory',verified:true});
 });
 it('does not overwrite GitHub when there are no memory notes',async()=>{range.mockResolvedValue({data:[]});const request=vi.fn();vi.stubGlobal('fetch',request);setup();await screen.findByRole('alert');expect(request).not.toHaveBeenCalled();expect(localStorage.getItem('workspace:github-sync:sync-test')).toBeNull()});
 it('does not save a connected state after a rejected push',async()=>{range.mockResolvedValueOnce({data:[{data:{content:'One'}}]}).mockResolvedValueOnce({data:[]});vi.stubGlobal('fetch',vi.fn().mockResolvedValueOnce({ok:false,status:404}).mockResolvedValueOnce({ok:false,status:403}));setup();await screen.findByRole('alert');await waitFor(()=>expect(screen.getByRole('button',{name:'Push bio_learnings.md to GitHub'})).toBeEnabled());expect(localStorage.getItem('workspace:github-sync:sync-test')).toBeNull()});
});
