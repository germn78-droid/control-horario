import { redirect } from 'next/navigation';

export default function Home() {
  // Redirect to dashboard or login (middleware will handle auth check)
  redirect('/dashboard');
}
