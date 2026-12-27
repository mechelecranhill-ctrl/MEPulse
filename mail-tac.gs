// Google Apps Script: hantar emel TAC
// Letak kunci di Project Settings > Script properties, nama: MAIL_KEY
function doPost(e) {
  const d = JSON.parse(e.postData.contents);
  const key = PropertiesService.getScriptProperties().getProperty('MAIL_KEY');
  if (!key || d.key !== key) return reply({ ok: false });
  if (d.notice) MailApp.sendEmail(d.to, 'M&E Connect: security notice', d.notice + '\nIf this was not you, tell the admin now.');
  else MailApp.sendEmail(d.to, 'M&E Connect: device registration TAC',
    'Your TAC: ' + d.tac + '\nValid for 10 minutes. Do not share this code.\nIf you did not register a device, tell the admin.');
  return reply({ ok: true });
}
function reply(o) {
  return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON);
}
