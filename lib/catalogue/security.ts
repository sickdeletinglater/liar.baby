import type { Tool } from "@/lib/tools";

export const securityTools: Tool[] = [
  {
    slug: "totp-generator",
    name: "TOTP Generator",
    seoTitle: "TOTP Generator – Two-Factor Codes From a Secret",
    tagline: "Make the six-digit code for a two-factor secret.",
    description:
      "Enter the base32 secret from an authenticator setup to see the current time-based code, a countdown to the next one and the code for the periods after that. Set the digits, the period and the hash to match the service.",
    category: "security",
    keywords: [
      "totp generator",
      "two factor code",
      "authenticator code",
      "rfc 6238",
      "otp secret",
      "base32 secret",
    ],
    faq: [
      {
        q: "Which standard is used?",
        a: "RFC 6238, the same time-based one-time password that authenticator apps use. SHA-1 with 6 digits and 30 seconds is the common setup.",
      },
      {
        q: "Why does the code not match my app?",
        a: "Check the digits, the period and the hash first. A device clock that is off by more than a period gives a different code.",
      },
      {
        q: "Can I use this instead of my authenticator app?",
        a: "It is a good way to test a secret. Keep the real secret in your app, and do not share the code or the secret with anyone.",
      },
    ],
  },
  {
    slug: "hmac-generator",
    name: "HMAC Generator",
    seoTitle: "HMAC Generator – SHA-1, SHA-256, SHA-384 and SHA-512",
    tagline: "Sign a message with a secret key.",
    description:
      "Make an HMAC of a message with a key, using SHA-1, SHA-256, SHA-384 or SHA-512. Choose hex or base64 output, enter the key as text or hex, and copy the signature or the plain hash of the message.",
    category: "security",
    keywords: [
      "hmac generator",
      "hmac sha256",
      "message authentication code",
      "sign a message",
      "api signature",
    ],
    faq: [
      {
        q: "How is HMAC different from a hash?",
        a: "A hash has no key, so anyone can make it. An HMAC needs the key, so it also proves who signed the message.",
      },
      {
        q: "Should the key be text or hex?",
        a: "Use the form the service gives you. A key shown as 64 hex characters is bytes, so pick hex and paste it as it is.",
      },
      {
        q: "Which output do APIs expect?",
        a: "Many use lowercase hex, others use base64. The tool shows both so you can match the example in the API docs.",
      },
    ],
  },
  {
    slug: "decoder",
    name: "Cipher Decoder",
    seoTitle: "Cipher Decoder – Decode Base64, Hex, Morse and Classical Ciphers",
    tagline: "Decode common ciphers, codes and encodings.",
    description:
      "Decode Base64, Base32, hex, binary, URL encoding, Morse and classical ciphers. Auto-decode ranks likely results, and Manual mode has keys for Caesar, Vigenère, affine and rail fence.",
    category: "security",
    keywords: [
      "cipher decoder",
      "decode base64",
      "hex decoder",
      "morse decoder",
      "caesar cipher",
    ],
    faq: [
      {
        q: "Does auto-decode always find the answer?",
        a: "No. It ranks readable candidates. Unknown ciphers or missing keys can hide the answer, so use Manual mode for those.",
      },
      {
        q: "Is this cryptography?",
        a: "These are classical ciphers and encodings, not modern encryption. They are easy to reverse and are not safe for secrets.",
      },
      {
        q: "Which Caesar shifts does it try?",
        a: "All 25 shifts. Auto-decode ranks them by how much the result looks like English.",
      },
    ],
  },
  {
    slug: "file-encrypter",
    name: "File Encrypter",
    seoTitle: "File Encrypter – Password Encryption with age",
    tagline: "Encrypt or decrypt a file with a passphrase.",
    description:
      "Encrypt any file with a passphrase using the age format. Decrypt age files with the same passphrase. Suitable for backups and for files you send by mail.",
    category: "security",
    also: ["files"],
    keywords: [
      "file encryption",
      "encrypt file",
      "age encryption",
      "password protect file",
      "decrypt file",
    ],
    faq: [
      {
        q: "Can I encrypt a folder?",
        a: "No. Encrypt one file at a time, or put the files in a ZIP and encrypt that.",
      },
      {
        q: "Can I open the .age file elsewhere?",
        a: "Yes. The age command-line tool and compatible apps can open passphrase-protected age files.",
      },
      {
        q: "What if I forget the passphrase?",
        a: "The file cannot be recovered. There is no recovery key and no copy of the passphrase.",
      },
    ],
  },
  {
    slug: "iban-checker",
    name: "IBAN Checker",
    seoTitle: "IBAN Checker – Validate IBAN and BIC",
    tagline: "Check and format an IBAN.",
    description:
      "Check an IBAN against its country length and ISO 7064 checksum. See the country, check digits and SEPA status, format it for print, and check a BIC.",
    category: "security",
    keywords: [
      "iban checker",
      "iban validator",
      "bic checker",
      "iban format",
      "sepa iban",
    ],
    faq: [
      {
        q: "Does a valid IBAN mean the account exists?",
        a: "No. The check proves the country, length and checksum. It does not prove that the bank account is open.",
      },
      {
        q: "Are spaces part of the IBAN?",
        a: "No. Spaces, dots and dashes are ignored. The print form groups the characters in fours.",
      },
      {
        q: "What are the two check digits for?",
        a: "They are an ISO 7064 result over the rest of the IBAN. One wrong digit changes them.",
      },
    ],
  },
  {
    slug: "passphrase-generator",
    name: "Passphrase Generator",
    seoTitle: "Passphrase Generator – Memorable Random Words",
    tagline: "Make a memorable passphrase from random words.",
    description:
      "Build a passphrase of 3 to 10 words from a built-in word list, with a separator, capitals and an optional number. The page shows the real entropy from the list size and the secure random source.",
    category: "security",
    keywords: [
      "passphrase generator",
      "diceware",
      "memorable password",
      "random words",
      "password phrase",
    ],
    faq: [
      {
        q: "How random is it?",
        a: "Each word comes from crypto.getRandomValues with rejection sampling, so every word in the list has the same chance.",
      },
      {
        q: "What entropy do I need?",
        a: "About 60 bits is solid for most accounts, and 80 bits or more is comfortable. A 6-word phrase is about 60 bits with this list.",
      },
      {
        q: "Is a passphrase better than a password?",
        a: "For typing, often yes. Words are easier to remember and type, and length matters more than symbols.",
      },
    ],
  },
  {
    slug: "password-audit",
    name: "Password Audit",
    seoTitle: "Password Audit – Check Strength in Your Browser",
    tagline: "See what makes a password weak.",
    description:
      "Check a password against length, character sets, repeats, sequences, years and common-password lists to get an entropy estimate and a plain warning list. The password stays in the tab.",
    category: "security",
    keywords: ["password strength", "password checker", "password audit", "entropy", "password test"],
    faq: [
      {
        q: "Is the password sent anywhere?",
        a: "No. All checks run in the page, and nothing is stored or logged.",
      },
      {
        q: "How is entropy worked out?",
        a: "It starts from length and character sets, then discounts repeats, sequences, years and common passwords.",
      },
      {
        q: "Can I trust the score?",
        a: "Treat it as a guide. A machine that tries billions of guesses a second needs far more entropy than a person guessing.",
      },
    ],
  },
  {
    slug: "checksum",
    name: "Checksum Calculator",
    seoTitle: "Checksum Calculator – CRC32 and Adler32",
    tagline: "Get CRC32 and Adler32 checksums for text or a file.",
    description:
      "Work out CRC32 and Adler32 for typed text or a dropped file, with the value in hex and decimal plus the byte count. Copy a value to compare it with a download or an archive.",
    category: "security",
    keywords: ["crc32 calculator", "adler32", "checksum", "file checksum", "crc check"],
    faq: [
      {
        q: "Where are these checksums used?",
        a: "PNG, ZIP, Gzip and many file formats store a CRC32. Adler32 is common in zlib streams.",
      },
      {
        q: "Can a checksum prove a file is safe?",
        a: "No. It finds accidental damage only. A checksum also cannot detect a change that someone made on purpose.",
      },
      {
        q: "Why does the byte count change for the same text?",
        a: "The count is UTF-8 bytes, so a character outside ASCII takes more than one byte.",
      },
    ],
  },
  {
    slug: "ssh-key-inspector",
    name: "SSH Key Inspector",
    seoTitle: "SSH Key Inspector – Type, Size and Fingerprint",
    tagline: "Read an OpenSSH public key.",
    description:
      "Paste an OpenSSH public key line to see its type, bit size and SHA-256 fingerprint, plus the comment. RSA keys under 2048 bits get a warning, and private keys are refused.",
    category: "security",
    keywords: [
      "ssh key fingerprint",
      "ssh-keygen",
      "public key inspector",
      "sha256 fingerprint",
      "rsa bits",
    ],
    faq: [
      {
        q: "Which key types work?",
        a: "ssh-rsa, ssh-ed25519, the ECDSA curves, sk- versions and ssh-dss. The type comes from the key blob itself.",
      },
      {
        q: "Why no MD5 fingerprint?",
        a: "Browsers do not offer MD5 in the crypto API, and a made-up value would be worse than none. SHA-256 is the modern default.",
      },
      {
        q: "Can I paste a private key?",
        a: "No. The page refuses a private key on purpose. Give it the public key from the .pub file.",
      },
    ],
  },
  {
    slug: "bcrypt-hash",
    name: "Password Hash Generator",
    seoTitle: "Password Hash Generator – bcrypt and PBKDF2",
    tagline: "Hash a password with bcrypt or PBKDF2, then check it.",
    description:
      "Make a bcrypt hash with a cost from 4 to 14, or a PBKDF2-SHA256 hash with 100,000 to 600,000 rounds. Paste a hash and a password to check a match. The password and the hash stay in the browser.",
    category: "security",
    keywords: [
      "bcrypt hash generator",
      "pbkdf2 hash",
      "password hash online",
      "bcrypt cost",
      "verify bcrypt hash",
    ],
    faq: [
      {
        q: "bcrypt or PBKDF2?",
        a: "Both are slow on purpose. bcrypt is the common pick for a login table. PBKDF2 comes with the browser crypto API, so it needs no library and is a safe default when bcrypt is not available.",
      },
      {
        q: "Which cost should I use?",
        a: "Cost 10 is a common default and takes about 100 ms. Each step up doubles the time for you and for an attacker. Set the highest cost your login can afford.",
      },
      {
        q: "Is my password sent anywhere?",
        a: "No. The page hashes in your browser and makes no network call. Still, do not type a real password into a site you do not trust.",
      },
    ],
  },
];
