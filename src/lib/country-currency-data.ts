import { getCountryDataList } from 'countries-list';
import { currencies } from 'countries-list/currencies';

export const countryOptions = getCountryDataList()
  .filter((country) => !country.userAssigned)
  .sort((a, b) => a.name.localeCompare(b.name))
  .map((country) => ({ code: country.iso2, name: country.name, currencies: country.currency }));

export const currencyOptions = Object.entries(currencies)
  .filter(([code, currency]) => /^[A-Z]{3}$/.test(code) && !code.startsWith('X') && !currency.withdrawn)
  .map(([code, currency]) => ({ code, name: currency.name, symbol: currency.symbol, decimals: currency.decimals }))
  .sort((a, b) => a.name.localeCompare(b.name));

export function defaultCurrencyForCountry(countryCode: string) {
  const country = countryOptions.find((item) => item.code === countryCode.toUpperCase());
  return country?.currencies.find((code) => currencyOptions.some((item) => item.code === code)) ?? 'USD';
}
