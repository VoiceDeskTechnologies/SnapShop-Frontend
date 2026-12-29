import LoginForm from './login-form';

export const metadata = { robots: { index: false } };

export default async function LoginPage() {
  return <LoginForm />;
}
