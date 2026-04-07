const crypto = require('crypto');

export let isDev: boolean = process.env.NODE_ENV === 'development'

// Single encryption key for both phone and email
const ENCRYPTION_KEY = process.env.ENCRYPTION_KEY;

/**
 * Encrypts sensitive data (phone/email) for storage in database
 * @param {string} data - Plain text data to encrypt
 * @returns {string} Encrypted string (format: iv:authTag:encrypted)
 */
export function encrypt(data: string) {
  if (!data) return null;
  
  if (!ENCRYPTION_KEY) {
    throw new Error('ENCRYPTION_KEY environment variable not set');
  }
  
  const iv = crypto.randomBytes(16);
  const cipher = crypto.createCipheriv(
    'aes-256-gcm',
    Buffer.from(ENCRYPTION_KEY, 'hex'),
    iv
  );
  
  let encrypted = cipher.update(data, 'utf8', 'hex');
  encrypted += cipher.final('hex');
  const authTag = cipher.getAuthTag();
  
  return `${iv.toString('hex')}:${authTag.toString('hex')}:${encrypted}`;
}

/**
 * Decrypts sensitive data (phone/email) for display to user
 * @param {string} encryptedData - Encrypted string from database
 * @returns {string} Plain text data
 */
export function decrypt(encryptedData: string) {
  if (!encryptedData) return null;
  
  if (!ENCRYPTION_KEY) {
    throw new Error('ENCRYPTION_KEY environment variable not set');
  }
  
  const [ivHex, authTagHex, encrypted] = encryptedData.split(':');
  
  const iv = Buffer.from(ivHex, 'hex');
  const authTag = Buffer.from(authTagHex, 'hex');
  const decipher = crypto.createDecipheriv(
    'aes-256-gcm',
    Buffer.from(ENCRYPTION_KEY, 'hex'),
    iv
  );
  
  decipher.setAuthTag(authTag);
  
  let decrypted = decipher.update(encrypted, 'hex', 'utf8');
  decrypted += decipher.final('utf8');
  
  return decrypted;
}

module.exports = { encrypt, decrypt };