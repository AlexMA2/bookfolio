import { createDecipheriv } from 'node:crypto';
import { SEALED } from './sealed.mjs';

/** WebCrypto, used by scripts/encrypt-contact.mjs, appends the AES-GCM tag to the ciphertext. */
const TAG_BYTES = 16;

/** Decrypts the contact details here, so that CONTACT_KEY never reaches the browser. */
export const handler = async () => {
  const headers = {
    'Content-Type': 'application/json',
    'Cache-Control': 'no-store',
    'X-Robots-Tag': 'noindex',
  };
  try {
    const key = Buffer.from(process.env.CONTACT_KEY ?? '', 'base64');
    const data = Buffer.from(SEALED.data, 'base64');
    const decipher = createDecipheriv('aes-256-gcm', key, Buffer.from(SEALED.iv, 'base64'));
    decipher.setAuthTag(data.subarray(-TAG_BYTES));
    const body = Buffer.concat([
      decipher.update(data.subarray(0, -TAG_BYTES)),
      decipher.final(),
    ]).toString('utf8');
    return { statusCode: 200, headers, body };
  } catch (error) {
    console.error('Is CONTACT_KEY set, and the one sealed.mjs was made with?', error.message);
    return { statusCode: 500, headers, body: '{"error":"Contact details unavailable"}' };
  }
};
