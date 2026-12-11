import {createFileRoute,Link,useNavigate} from '@tanstack/react-router';
import {Button} from '@/components/ui/button';
import {pageHead} from '@/lib/workspace/meta';
import {AuthForm} from '@/components/workspace/auth-form';
export const Route=createFileRoute('/auth')({head:()=>pageHead('Sign in — Private workspace','Sign in or create your private account with email/password or Google.'),component:Auth});
function Auth(){const navigate=useNavigate();return <main className="auth-page"><Button asChild variant="ghost" className="absolute left-5 top-5"><Link to="/">← Back to chat</Link></Button><div className="w-full max-w-sm space-y-5"><h1 className="text-center text-3xl font-medium">Welcome back</h1><AuthForm onDone={()=>navigate({to:'/'})}/></div></main>}
