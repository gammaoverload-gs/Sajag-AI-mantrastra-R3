export function defang(text) {
  return text
    .replace(/\b(?:https?:\/\/|www\.)\S+/gi, 'hxxp://[BLOCKED]')
    .replace(/[\w.+-]+@[\w.-]+/g, '[REDACTED-ID]')
    .replace(/\b(?:[a-z0-9-]+\.)+(?:com|in|net|org|co|xyz|top|info|ly|me|link|example)\b(?:\/\S*)?/gi, 'hxxp://[BLOCKED]')
    .replace(/(?:\+?\d[\s-]?){9,}\d/g, '[REDACTED]')
    .replace(/\b(otp|pin|cvv)(\s*(?:is|hai|:|-)?\s*)\d{3,8}\b/gi, '$1$2[REDACTED]');
}
