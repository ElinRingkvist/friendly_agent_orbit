import {z} from 'zod';

export function repositoryTarget(input:string){
 const value=input.trim().replace(/^https:\/\/github\.com\//,'').replace(/\/$/,'');
 if(!/^[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,38})\/[a-zA-Z0-9_.-]+$/.test(value)||value.endsWith('/..')||value.endsWith('/.'))throw new Error('Enter a GitHub repository as owner/repository.');
 return value;
}
export function webhookTarget(input:string){
 const url=new URL(input);
 if(url.protocol!=='https:'||url.username||url.password||['localhost','127.0.0.1','[::1]'].includes(url.hostname))throw new Error('Use a public HTTPS address without credentials.');
 if([...url.searchParams.keys()].some(key=>/token|secret|password|api.?key|signature|auth/i.test(key)))throw new Error('Do not save secret tokens in webhook addresses.');
 return url.toString();
}
export const connectorPreferences=z.object({repository:z.string().default(''),health:z.record(z.object({url:z.string(),enabled:z.boolean()})).default({})});
export function connectorKey(scope:string){return `workspace:connectors:${scope}`;}