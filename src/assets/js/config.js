/* KOHANI site configuration — edit without rebuilding the site.
 *
 * formEndpoint — URL that receives every lead (orders, 1-click orders, callbacks,
 *   size consultations, reviews) as a JSON POST. Works with Google Apps Script
 *   (see integrations/google-apps-script.gs), Make/Zapier/n8n webhooks, a CRM webhook
 *   or your own backend. While empty, the visitor gets a ready-made message to send
 *   by e-mail / Telegram / Viber, so no request is lost.
 * formNoCors — set true for endpoints that do not send CORS headers (e.g. Google Apps
 *   Script): the request is sent "blind" and treated as delivered.
 * gtmId — Google Tag Manager container (the original site used GTM-NGPGNK2S).
 *   Leave empty on preview/staging copies so analytics is not polluted.
 */
window.KOHANI_CONFIG = {
  formEndpoint: '',
  formNoCors: false,
  gtmId: '',
  phone: '+380991000088',
  phoneHuman: '+38 (099) 100-00-88',
  email: 'kohanibtq@gmail.com',
  telegram: 'https://t.me/kohani_btq',
  viber: 'viber://chat?number=%2B380991000088'
};
