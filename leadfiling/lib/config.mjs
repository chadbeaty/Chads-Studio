export const SITE = 'https://leadfiling.com';
export const FB_GROUP = 'https://www.facebook.com/groups/972041451999971';
export const EMAIL = 'hello@leadfiling.com';
export const FROM = 'LeadFiling <hello@leadfiling.com>';
export const ADDRESS = '1 E Erie St, Suite 525-2749, Chicago, IL 60611';
export const FORMSPREE = 'https://formspree.io/f/xbgdepgy';
export const TRIAL_DAYS = 14;
// Prices are the owner's. Don't change them without asking.
export const PAY = {
  hammer: 'https://buy.stripe.com/5kQ14pgrr5NB5Et5uu4AU00',
  foreman: 'https://buy.stripe.com/5kQfZj2AB5NB1od4qq4AU01',
};
export const emailOn = () => Boolean(process.env.RESEND_API_KEY);
