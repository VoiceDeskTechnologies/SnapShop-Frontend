import { getIdentity } from '@/lib/session';
import OnboardingForm from './onboarding-form';

export default async function OnboardingPage({ searchParams }: { searchParams: Promise<{ storeName?: string }> }) {
  const query = await searchParams;
  const { user } = await getIdentity();
  return <OnboardingForm defaultCountry={user.country ?? ''} defaultStoreName={query.storeName ?? user.businessName ?? ''} />;
}
