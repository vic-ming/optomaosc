import { ZendeskBotType } from '../providers/apiProvider';

export const bitsToGigabytes = (bits: bigint, precision: number = 2): number | bigint => {
  const divisor = 1073741824;
  if (bits > BigInt(Number.MAX_SAFE_INTEGER)) {
    const quotient = bits / BigInt(divisor);
    const remainder = bits % BigInt(divisor);
    const decimalPart = Number(remainder) / divisor;
    return Number((Number(quotient) + decimalPart).toFixed(precision));
  }
  const gigabytes = Number(bits) / divisor;
  return Number(gigabytes.toFixed(precision));
};

export const isJSON = (text: string) => {
  try {
    JSON.parse(text);
    return true;
  } catch (e) {
    return false;
  }
};

export const openZendeskChatbot = (botType: ZendeskBotType | '') => {
  if (typeof window !== 'undefined' && window.zE) {
    if (botType === ZendeskBotType.Classic) {
      window.zE('webWidget', 'show');
      window.zE('webWidget', 'open');
    }
    if (botType === ZendeskBotType.Messenger) {
      window.zE('messenger', 'open');
    }
  } else {
    console.warn('Zendesk API not loaded');
  }
};
