export const useDateHelper = () => {
    //const locale = typeof navigator !== 'undefined' ? navigator.language : 'zh-TW';
    const getUserLocaleDate = (input: string | Date, locale: string='zh-TW') => {
      const date = input instanceof Date ? input : new Date(input);
      return date.toLocaleDateString(locale, {
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
      });
    };
    const getAddMonthsDate= (
      input: string | Date,
      months: number,
      locale: string = 'zh-TW'
    ) => {
      const date = input instanceof Date ? new Date(input) : new Date(input);
      date.setMonth(date.getMonth() + months);
      return date.toLocaleDateString(locale, {
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
      });
    };
    return { getUserLocaleDate,getAddMonthsDate };
  };
  