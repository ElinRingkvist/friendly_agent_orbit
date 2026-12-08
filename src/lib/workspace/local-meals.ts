import {z} from 'zod';

export const photoConsent=z.object({asked:z.boolean(),enabled:z.boolean()});
export const photoLimit=10*1024*1024;
export function validateMealPhoto(file:Pick<File,'type'|'size'>){
 if(!file.type.startsWith('image/'))throw new Error('Choose an image of your meal.');
 if(file.size>photoLimit)throw new Error('Meal photos must be under 10 MB.');
 if(file.size===0)throw new Error('This photo is empty. Choose another image.');
}
export function consentKey(scope:string){return `workspace:meal-consent:${scope}`;}
export function readPhotoConsent(scope:string){
 const parsed=photoConsent.safeParse(JSON.parse(localStorage.getItem(consentKey(scope))??'null'));
 return parsed.success?parsed.data:{asked:false,enabled:false};
}
export type LocalMealPhoto={id:string;scope:string;thread:string;name:string;createdAt:string;photo:Blob;automatic:boolean;status:'saved'|'awaiting-service'|'analyzing'|'analyzed'|'failed';result?:string};
function openPhotos():Promise<IDBDatabase>{return new Promise((resolve,reject)=>{
 const request=indexedDB.open('workspace-private-photos',1);
 request.onupgradeneeded=()=>request.result.createObjectStore('photos',{keyPath:'id'});
 request.onsuccess=()=>resolve(request.result);
 request.onerror=()=>reject(new Error('Photo storage is unavailable on this device.'));
})}
export async function storePhoto(photo:LocalMealPhoto){
 const db=await openPhotos();
 try{await new Promise<void>((resolve,reject)=>{const tx=db.transaction('photos','readwrite');tx.objectStore('photos').put(photo);tx.oncomplete=()=>resolve();tx.onerror=()=>reject(new Error('Your photo could not be saved. Check available device storage.'));tx.onabort=()=>reject(new Error('Your photo could not be saved.'))})}finally{db.close()}
}
export async function readPhotos(scope:string,thread:string){
 const db=await openPhotos();
 try{return await new Promise<LocalMealPhoto[]>((resolve,reject)=>{const request=db.transaction('photos').objectStore('photos').getAll();request.onsuccess=()=>resolve((request.result as LocalMealPhoto[]).filter(photo=>photo.scope===scope&&photo.thread===thread).sort((a,b)=>a.createdAt.localeCompare(b.createdAt)));request.onerror=()=>reject(new Error('Saved photos could not be loaded.'))})}finally{db.close()}
}
export async function removePhoto(id:string){
 const db=await openPhotos();
 try{await new Promise<void>((resolve,reject)=>{const tx=db.transaction('photos','readwrite');tx.objectStore('photos').delete(id);tx.oncomplete=()=>resolve();tx.onerror=()=>reject(new Error('Photo could not be deleted.'))})}finally{db.close()}
}