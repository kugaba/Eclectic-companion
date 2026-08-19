/**
 * Utility for generating vCard (.vcf) data and sharing project contacts
 */
import { ProjectContact } from '../types';

export const generateVCardString = (contact: ProjectContact, projectName?: string): string => {
  const noteLines = [
    projectName ? `Project: ${projectName}` : '',
    contact.trade ? `Trade: ${contact.trade}` : '',
    contact.company ? `Company: ${contact.company}` : '',
    contact.siteLocation ? `Location: ${contact.siteLocation}` : '',
    contact.notes ? `Notes: ${contact.notes}` : '',
  ]
    .filter(Boolean)
    .join(' | ');

  const vcard = [
    'BEGIN:VCARD',
    'VERSION:3.0',
    `FN:${contact.name}`,
    `N:;${contact.name};;;`,
    contact.company ? `ORG:${contact.company}` : '',
    contact.role ? `TITLE:${contact.role}` : '',
    `TEL;TYPE=CELL,VOICE:${contact.phone}`,
    contact.whatsapp && contact.whatsapp !== contact.phone
      ? `TEL;TYPE=WORK,VOICE:${contact.whatsapp}`
      : '',
    contact.email ? `EMAIL;TYPE=INTERNET:${contact.email}` : '',
    noteLines ? `NOTE:${noteLines}` : '',
    'END:VCARD',
  ]
    .filter(Boolean)
    .join('\r\n');

  return vcard;
};

export const generateBatchVCardString = (
  contacts: ProjectContact[],
  projectName?: string
): string => {
  return contacts.map((c) => generateVCardString(c, projectName)).join('\r\n\r\n');
};

export const downloadVCardFile = (
  vcardContent: string,
  filename: string = 'contact.vcf'
): void => {
  const blob = new Blob([vcardContent], { type: 'text/vcard;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.setAttribute('download', filename);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
};

export const formatContactShareText = (contact: ProjectContact, projectName?: string): string => {
  let text = `👷 *${contact.name}*`;
  if (contact.role) text += `\n📌 Role: ${contact.role}`;
  if (contact.trade) text += `\n🔧 Trade: ${contact.trade}`;
  if (contact.company) text += `\n🏢 Company: ${contact.company}`;
  if (projectName) text += `\n🏗️ Project: ${projectName}`;
  text += `\n📞 Phone: ${contact.phone}`;
  if (contact.whatsapp && contact.whatsapp !== contact.phone) {
    text += `\n💬 WhatsApp: ${contact.whatsapp}`;
  }
  if (contact.email) text += `\n✉️ Email: ${contact.email}`;
  if (contact.siteLocation) text += `\n📍 Site Desk: ${contact.siteLocation}`;
  if (contact.isEmergencyContact) text += `\n🚨 *Emergency Site Contact*`;
  return text;
};

export const formatProjectDirectoryShareText = (
  contacts: ProjectContact[],
  projectName: string
): string => {
  let text = `📋 *PROJECT CONTACT DIRECTORY*\n🏗️ *${projectName}*\n━━━━━━━━━━━━━━━━━━━━\n\n`;

  contacts.forEach((c, idx) => {
    text += `${idx + 1}. *${c.name}* (${c.role})\n`;
    text += `   📞 ${c.phone}`;
    if (c.company) text += ` | ${c.company}`;
    if (c.isEmergencyContact) text += ` 🚨 [EMERGENCY]`;
    text += `\n\n`;
  });

  text += `━━━━━━━━━━━━━━━━━━━━\nShared via Eclectic Companion Pro`;
  return text;
};
