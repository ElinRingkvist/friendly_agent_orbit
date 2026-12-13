import {describe,it,expect} from 'vitest';
import {scanLimitReached,utcDayStart} from '@/lib/workspace/plans';
describe('Free plan',()=>{
 it('blocks the 11th scan of the day',()=>{expect(scanLimitReached(9)).toBe(false);expect(scanLimitReached(10)).toBe(true)});
 it('resets scans at UTC midnight',()=>{expect(utcDayStart(new Date('2026-12-13T23:30:00+01:00'))).toBe('2026-12-13T00:00:00.000Z')});
});
