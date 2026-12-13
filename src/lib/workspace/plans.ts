export const FREE_DAILY_SCANS=10;
export const SCAN_LIMIT_MESSAGE='DAILY_SCAN_LIMIT: Free plan allows 10 meal scans per day.';
export const WAITLIST_URL='https://form.typeform.com/to/QhsBwCGz';
export function scanLimitReached(scansToday:number){return scansToday>=FREE_DAILY_SCANS}
export function utcDayStart(now=new Date()){const d=new Date(now);d.setUTCHours(0,0,0,0);return d.toISOString()}
export const paidTiers=[
 {name:'Pro',price:'$20/month',badge:'Coming Soon',cta:'Join the waitlist',features:['Unlimited daily meal scans and agent loops','100% local offline execution (zero cloud data sharing)','Unified holistic tracking across diet, workouts & rehab','Cross-device vector memory']},
 {name:'Enterprise / Clinics',price:'Custom pricing',badge:'Contact Sales',cta:'Contact sales',features:['Commercial dual-license (bypasses AGPL-3.0 restrictions)','100% air-gapped on-premise offline engine (HIPAA/GDPR)','Mathematical formal verification for clinical rehab guardrails','Zero-knowledge federated learning']},
] as const;
