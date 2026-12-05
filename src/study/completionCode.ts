const ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789'

export function generateCompletionCode(length = 6) {
  let code = ''
  while (code.length < length) {
    const [byte] = crypto.getRandomValues(new Uint8Array(1))
    // 252 is the largest multiple of 36 below 256; rejecting the rest keeps every character equally likely.
    if (byte < 252) code += ALPHABET[byte % ALPHABET.length]
  }
  return code
}
