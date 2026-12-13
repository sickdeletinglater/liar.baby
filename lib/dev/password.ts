const COMMON = new Set([
  "password",
  "password1",
  "123456",
  "12345678",
  "123456789",
  "qwerty",
  "qwerty123",
  "abc123",
  "letmein",
  "welcome",
  "admin",
  "monkey",
  "dragon",
  "football",
  "iloveyou",
  "sunshine",
  "princess",
  "master",
  "login",
  "passw0rd",
  "starwars",
  "whatever",
  "trustno1",
  "1q2w3e4r",
  "654321",
  "111111",
]);

const SEQUENCES = ["abcdefghijklmnopqrstuvwxyz", "0123456789", "qwertyuiop", "asdfghjkl", "zxcvbnm"];

export type PasswordReport = {
  length: number;
  sets: { lower: boolean; upper: boolean; digit: boolean; symbol: boolean };
  alphabet: number;
  entropy: number;
  guesses: string;
  score: 0 | 1 | 2 | 3 | 4;
  verdict: string;
  warnings: string[];
};

function hasSequence(password: string): boolean {
  const lower = password.toLowerCase();
  for (const sequence of SEQUENCES) {
    for (let index = 0; index + 4 <= sequence.length; index += 1) {
      const slice = sequence.slice(index, index + 4);
      if (lower.includes(slice) || lower.includes([...slice].reverse().join(""))) return true;
    }
  }
  return false;
}

function longestRun(password: string): number {
  let longest = 1;
  let run = 1;
  for (let index = 1; index < password.length; index += 1) {
    run = password[index] === password[index - 1] ? run + 1 : 1;
    longest = Math.max(longest, run);
  }
  return password.length ? longest : 0;
}

function groupGuesses(bits: number): string {
  if (bits > 102) return "more than 5e30";
  const value = 2 ** bits;
  if (value >= 1e15) return `${(value / 1e15).toFixed(1)} quadrillion`;
  if (value >= 1e12) return `${(value / 1e12).toFixed(1)} trillion`;
  if (value >= 1e9) return `${(value / 1e9).toFixed(1)} billion`;
  if (value >= 1e6) return `${(value / 1e6).toFixed(1)} million`;
  if (value >= 1e3) return `${(value / 1e3).toFixed(1)} thousand`;
  return `${Math.round(value)}`;
}

export function auditPassword(password: string): PasswordReport {
  const sets = {
    lower: /[a-z]/.test(password),
    upper: /[A-Z]/.test(password),
    digit: /[0-9]/.test(password),
    symbol: /[^A-Za-z0-9]/.test(password),
  };
  const alphabet =
    (sets.lower ? 26 : 0) + (sets.upper ? 26 : 0) + (sets.digit ? 10 : 0) + (sets.symbol ? 33 : 0);

  const warnings: string[] = [];
  const run = longestRun(password);
  const sequence = hasSequence(password);
  const common = COMMON.has(password.toLowerCase());

  let effective = password.length;
  if (run >= 3) {
    effective -= run - 2;
    warnings.push(`A character repeats ${run} times in a row.`);
  }
  if (sequence) {
    effective -= 2;
    warnings.push("It contains a keyboard or alphabet sequence such as 1234 or qwer.");
  }
  if (/\b(19|20)\d{2}\b/.test(password)) {
    effective -= 2;
    warnings.push("It contains what looks like a year.");
  }
  if (/^[a-z]+$/i.test(password)) warnings.push("It uses letters only.");
  if (sets.lower && sets.upper && sets.digit && !sets.symbol && password.includes("1")) {
    warnings.push("A capital letter and a 1 on the end is the first pattern an attacker tries.");
  }
  if (password.length < 12) warnings.push("Under 12 characters is short for a password.");
  if (common) {
    effective = Math.min(effective, 4);
    warnings.unshift("This password appears in common password lists.");
  }

  const entropy = Math.max(0, Math.round(effective * Math.log2(Math.max(alphabet, 2)) * 10) / 10);
  const score: PasswordReport["score"] =
    entropy < 28 ? 0 : entropy < 36 ? 1 : entropy < 60 ? 2 : entropy < 80 ? 3 : 4;
  const verdict = ["very weak", "weak", "fair", "good", "strong"][score];

  return {
    length: password.length,
    sets,
    alphabet,
    entropy,
    guesses: groupGuesses(entropy),
    score,
    verdict,
    warnings,
  };
}
