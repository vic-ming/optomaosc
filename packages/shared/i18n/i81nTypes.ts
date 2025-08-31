export const SUPPORTED_LANGUAGES: Array<{
  code: string;
  name: string;
  localizedName: string;
}> = [
  { code: 'en', name: 'English', localizedName: 'English' },
  { code: 'zh-TW', name: 'Chinese Traditional', localizedName: '繁體中文' },
  { code: 'zh-CN', name: 'Chinese Simplified', localizedName: '简体中文' },
  { code: 'fr', name: 'French', localizedName: 'Français' },
  { code: 'de', name: 'German', localizedName: 'Deutsch' },
  { code: 'it', name: 'Italian', localizedName: 'Italiano' },
  { code: 'es', name: 'Spanish', localizedName: 'Español' },
  { code: 'pt', name: 'Portuguese', localizedName: 'Português' },
  { code: 'ja', name: 'Japanese', localizedName: '日本語' },
  { code: 'ko', name: 'Korean', localizedName: '한국어' },
  { code: 'ru', name: 'Russian', localizedName: 'Русский' },
  { code: 'cs', name: 'Czech', localizedName: 'Čeština' },
  { code: 'pl', name: 'Polish', localizedName: 'Polski' },
  { code: 'nl', name: 'Dutch', localizedName: 'Nederlands' },
  { code: 'tr', name: 'Turkish', localizedName: 'Türkçe' },
  { code: 'el', name: 'Greek', localizedName: 'ελληνικά' },
  { code: 'hu', name: 'Hungarian', localizedName: 'Magyar' },
  { code: 'no', name: 'Norwegian', localizedName: 'Norsk' },
  { code: 'da', name: 'Danish', localizedName: 'Dansk' },
  { code: 'fi', name: 'Finnish', localizedName: 'Suomi' },
  { code: 'sv', name: 'Swedish', localizedName: 'Svenska' },
  { code: 'vi', name: 'Vietnamese', localizedName: 'Tiếng Việt' },
  { code: 'ar', name: 'Arabic', localizedName: 'عربي' },
  { code: 'fa', name: 'Persian', localizedName: 'فارسی' },
  { code: 'ro', name: 'Romanian', localizedName: 'Română' },
];

export function detectLanguage() {
  const languages = SUPPORTED_LANGUAGES.filter(
    (lang) => window?.navigator.languages.filter((language) => lang.code === language)[0],
  );
  return languages[0]?.code;
}
