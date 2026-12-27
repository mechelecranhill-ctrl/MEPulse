// Google Apps Script: hantar emel TAC
// Letak kunci di Project Settings > Script properties, nama: MAIL_KEY
function doPost(e) {
  const d = JSON.parse(e.postData.contents);
  const key = PropertiesService.getScriptProperties().getProperty('MAIL_KEY');
  if (!key || d.key !== key) return reply({ ok: false });
  if (d.notice) MailApp.sendEmail(d.to, 'M&E Connect: makluman keselamatan', d.notice + '\nJika bukan anda, maklumkan admin segera.');
  else MailApp.sendEmail(d.to, 'M&E Connect: TAC daftar peranti',
    'TAC anda: ' + d.tac + '\nSah selama 10 minit. Jangan kongsi kod ini.\nJika anda tidak mendaftar peranti, maklumkan admin.');
  return reply({ ok: true });
}
function reply(o) {
  return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON);
}
