import { getCountryDataList } from 'countries-list';

const timezones = [
  { value: 'UTC', label: 'Coordinated Universal Time (UTC)' },
  ...Intl.supportedValuesOf('timeZone').filter(zone => zone !== 'UTC').map(zone => ({
    value: zone,
    label: zone.replaceAll('_', ' ').replaceAll('/', ' / '),
  })),
];

const languageNames = new Intl.DisplayNames('en', { type: 'language' });
const localeCodes = new Set(getCountryDataList().filter(country => !country.userAssigned).flatMap(country =>
  country.languages.flatMap(language => [language, `${language}-${country.iso2}`]),
));
const locales = Intl.DateTimeFormat.supportedLocalesOf([...localeCodes])
  .map(code => ({ value: code, label: `${languageNames.of(code)} (${code})` }))
  .sort((first, second) => first.label.localeCompare(second.label, 'en'));

type Option = { value: string; label: string };

function RegionalSelect({ name, label, value, options }: {
  name: string;
  label: string;
  value: string;
  options: Option[];
}) {
  return (
    <label className="block min-w-0 text-sm font-medium text-gray-800">
      {label}
      <select name={name} defaultValue={value} required
        className="mt-1.5 block w-full rounded-lg border border-gray-300 bg-white px-3 py-2.5 text-sm text-gray-900 outline-none focus:border-[#FFA07A] focus:ring-2 focus:ring-[#FFA07A]/20">
        {value ? !options.some(option => option.value === value) && <option value={value}>{value} (current)</option>
          : <option value="" disabled>Choose an option</option>}
        {options.map(option => <option key={option.value} value={option.value}>{option.label}</option>)}
      </select>
    </label>
  );
}

export function TimezoneSelect({ value }: { value: string }) {
  return <RegionalSelect name="timezone" label="Timezone" value={value} options={timezones} />;
}

export function LocaleSelect({ value }: { value: string }) {
  return <RegionalSelect name="locale" label="Language and region format" value={value} options={locales} />;
}
