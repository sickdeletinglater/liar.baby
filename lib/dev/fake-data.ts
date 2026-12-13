const FIRST_NAMES = [
  "Ada", "Amir", "Ana", "Ben", "Chloe", "Daniel", "Elena", "Felix", "Grace", "Hugo",
  "Iris", "Jonas", "Kira", "Leo", "Maya", "Nina", "Omar", "Priya", "Quinn", "Rosa",
  "Sam", "Tara", "Theo", "Uma", "Victor", "Wren", "Xena", "Yusuf", "Zara", "Noah",
];

const LAST_NAMES = [
  "Abbott", "Berger", "Costa", "Dahl", "Evans", "Fischer", "Garcia", "Holm", "Ito", "Jensen",
  "Keller", "Lopez", "Meyer", "Novak", "Okafor", "Patel", "Quist", "Rossi", "Silva", "Tanaka",
  "Ueda", "Varga", "Weber", "Xu", "Yilmaz", "Zhang", "Adeyemi", "Bauer", "Chan", "Duarte",
];

const CITIES = [
  "Ashford", "Bergen", "Cedar Falls", "Dover", "Elmwood", "Fairview", "Glencoe", "Harrow",
  "Ivybridge", "Juniper", "Kingsley", "Larkspur", "Marlow", "Northfield", "Oakham", "Pinehurst",
  "Quarry Bay", "Redwood", "Stonebridge", "Thornbury",
];

const STREETS = [
  "Ash Lane", "Birch Road", "Cedar Street", "Dale Avenue", "Elm Close", "Fern Way",
  "Garden Row", "Harbour Street", "Ivy Court", "Juniper Walk", "Kestrel Drive", "Larch Lane",
  "Mill Road", "Oak Terrace", "Poplar Street", "Quarry Lane", "Rose Hill", "Sycamore Way",
];

const COMPANIES = [
  "Acorn Studio", "Blue Peak", "Cobalt Works", "Drift Labs", "Ember Group", "Field Notes",
  "Glasshouse", "Harbor & Co", "Ironwood", "Junction Media", "Kite Supply", "Lumen Design",
];

const DOMAINS = ["example.com", "example.net", "mail.test", "inbox.test"];

export type FakeRow = {
  name: string;
  username: string;
  email: string;
  phone: string;
  company: string;
  address: string;
  city: string;
  postcode: string;
  birthday: string;
  id: string;
};

function pick<T>(list: T[]): T {
  return list[Math.floor(Math.random() * list.length)];
}

function digits(length: number): string {
  let out = "";
  for (let index = 0; index < length; index += 1) out += Math.floor(Math.random() * 10);
  return out;
}

function birthday(): string {
  const year = 1960 + Math.floor(Math.random() * 45);
  const month = 1 + Math.floor(Math.random() * 12);
  const day = 1 + Math.floor(Math.random() * 28);
  return `${year}-${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
}

export function makeRows(count: number): FakeRow[] {
  return Array.from({ length: count }, () => {
    const first = pick(FIRST_NAMES);
    const last = pick(LAST_NAMES);
    const username = `${first}.${last}${digits(2)}`.toLowerCase().replace(/[^a-z0-9.]/g, "");
    return {
      name: `${first} ${last}`,
      username,
      email: `${username}@${pick(DOMAINS)}`,
      phone: `+1 555 ${digits(3)} ${digits(4)}`,
      company: pick(COMPANIES),
      address: `${1 + Math.floor(Math.random() * 240)} ${pick(STREETS)}`,
      city: pick(CITIES),
      postcode: `${digits(5)}`,
      birthday: birthday(),
      id: crypto.randomUUID(),
    };
  });
}

const COLUMNS: (keyof FakeRow)[] = [
  "name",
  "username",
  "email",
  "phone",
  "company",
  "address",
  "city",
  "postcode",
  "birthday",
  "id",
];

function csvCell(value: string): string {
  return /[",\n]/.test(value) ? `"${value.replace(/"/g, '""')}"` : value;
}

export function rowsToCsv(rows: FakeRow[]): string {
  const header = COLUMNS.join(",");
  const body = rows.map((row) => COLUMNS.map((column) => csvCell(row[column])).join(","));
  return [header, ...body].join("\n");
}
