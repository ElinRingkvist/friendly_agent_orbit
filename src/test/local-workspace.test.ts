import {describe,it,expect} from 'vitest';
import {consentKey,readPhotoConsent,validateMealPhoto} from '@/lib/workspace/local-meals';
import {repositoryTarget,webhookTarget,connectorKey} from '@/lib/workspace/local-connectors';
import {mealAnalysis,shouldAutoAnalyze} from '@/lib/workspace/meal';
describe('Local meal photo rules',()=>{
 it('requires explicit automatic analysis consent',()=>{localStorage.clear();expect(readPhotoConsent('account').enabled).toBe(false);expect(readPhotoConsent('account').asked).toBe(false);localStorage.setItem(consentKey('account'),JSON.stringify({asked:true,enabled:true}));expect(readPhotoConsent('account').enabled).toBe(true);expect(readPhotoConsent('other').enabled).toBe(false)});
 it('does not start analysis for documents or without consent',()=>{expect(shouldAutoAnalyze(false,true,'image/jpeg')).toBe(false);expect(shouldAutoAnalyze(true,false,'image/jpeg')).toBe(false);expect(shouldAutoAnalyze(true,true,'application/pdf')).toBe(false);expect(shouldAutoAnalyze(true,true,'image/jpeg')).toBe(true)});
 it('accepts only nonempty images up to 10 MB',()=>{expect(()=>validateMealPhoto({type:'image/jpeg',size:10*1024*1024})).not.toThrow();expect(()=>validateMealPhoto({type:'image/jpeg',size:10*1024*1024+1})).toThrow();expect(()=>validateMealPhoto({type:'application/pdf',size:100})).toThrow();expect(()=>validateMealPhoto({type:'image/jpeg',size:0})).toThrow()});
 it('requires food items and nonnegative calorie and macro estimates',()=>{const meal={food_items:[{name:'Rice',portion:'1 cup'}],calories:200,protein:4,carbs:45,fats:1,uncertainty:'Portion estimate'};expect(mealAnalysis.parse(meal).calories).toBe(200);expect(()=>mealAnalysis.parse({...meal,protein:-1})).toThrow();expect(()=>mealAnalysis.parse({...meal,food_items:[]})).toThrow()});
});
describe('Local connector rules',()=>{
 it('scopes connector preferences to the current account',()=>{expect(connectorKey('first')).not.toBe(connectorKey('second'))});
 it('accepts GitHub repository targets without arbitrary destinations',()=>{expect(repositoryTarget('https://github.com/example/repo')).toBe('example/repo');expect(()=>repositoryTarget('https://other.example/repo')).toThrow();expect(()=>repositoryTarget('owner/../repo')).toThrow()});
 it('does not save insecure webhook destinations or credentials',()=>{expect(webhookTarget('https://example.org/hook')).toBe('https://example.org/hook');expect(()=>webhookTarget('http://example.org')).toThrow();expect(()=>webhookTarget('https://user:password@example.org')).toThrow();expect(()=>webhookTarget('https://example.org?token=private')).toThrow()});
});