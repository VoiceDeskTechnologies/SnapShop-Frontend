export interface ManualPaymentMethod {
  id: string;
  kind: 'bank_transfer' | 'custom';
  bankCode: string;
  name: string;
  accountName: string;
  accountNumber: string;
  branch: string;
  accountType: string;
  routingCode: string;
  instructions: string;
  currency?: string;
  enabled: boolean;
}

export interface BankPreset { code: string; name: string; logo: string; logoBackground?: string }

const jamaica: BankPreset[] = [
  { code: 'scotiabank', name: 'Scotiabank Jamaica', logo: '/bank-logos/scotiabank.svg' },
  { code: 'ncb', name: 'National Commercial Bank (N.C.B)', logo: '/bank-logos/ncb.svg', logoBackground: '#063b78' },
  { code: 'jmmb', name: 'JMMB Bank', logo: '/bank-logos/jmmb.png' },
  { code: 'first-global', name: 'First Global Bank', logo: '/bank-logos/first-global.svg' },
  { code: 'jn-bank', name: 'JN Bank', logo: '/bank-logos/jn-bank.jpg' },
];

const regional: BankPreset[] = [
  { code: 'scotiabank', name: 'Scotiabank', logo: '/bank-logos/scotiabank.svg' },
  { code: 'cibc-firstcaribbean', name: 'CIBC Caribbean', logo: '/bank-logos/caribbean-bank.svg' },
  { code: 'rbc-caribbean', name: 'RBC Royal Bank Caribbean', logo: '/bank-logos/caribbean-bank.svg' },
  { code: 'republic-bank', name: 'Republic Bank', logo: '/bank-logos/caribbean-bank.svg' },
];

const countryBanks: Record<string, BankPreset[]> = {
  JM: jamaica,
  BB: [...regional, { code: 'jmmb', name: 'JMMB Bank', logo: '/bank-logos/jmmb.png' }],
  TT: [...regional, { code: 'jmmb', name: 'JMMB Bank', logo: '/bank-logos/jmmb.png' }],
  KY: [regional[0]!, regional[1]!, regional[2]!, { code: 'cayman-national', name: 'Cayman National Bank', logo: '/bank-logos/caribbean-bank.svg' }],
  BS: [regional[0]!, regional[1]!, regional[2]!, { code: 'bank-of-bahamas', name: 'Bank of The Bahamas', logo: '/bank-logos/caribbean-bank.svg' }],
  AG: [...regional], AI: [...regional], AW: [...regional], BZ: [...regional], DM: [...regional], GD: [...regional], GY: [...regional], HT: [...regional], KN: [...regional], LC: [...regional], MS: [...regional], SR: [...regional], VC: [...regional], VG: [...regional],
};

export function bankPresetsForCountry(country: string | null | undefined): BankPreset[] {
  return countryBanks[(country ?? '').toUpperCase()] ?? regional;
}

export const EMPTY_MANUAL_PAYMENT_METHOD: Omit<ManualPaymentMethod, 'id'> = {
  kind: 'bank_transfer', bankCode: 'custom-bank', name: '', accountName: '', accountNumber: '', branch: '', accountType: '', routingCode: '', instructions: '', enabled: false,
};

export function bankLogoForMethod(method: Pick<ManualPaymentMethod, 'bankCode' | 'kind'>, country: string | null | undefined) {
  return method.kind === 'custom' ? null : bankPresetsForCountry(country).find((bank) => bank.code === method.bankCode)?.logo ?? '/bank-logos/caribbean-bank.svg';
}
