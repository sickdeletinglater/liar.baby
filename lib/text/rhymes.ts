export type RhymeMode = "perfect" | "near";

const WORDS = `able about above accept add afraid after again age air all allow almost alone along already also always among amount angle animal answer any appear apple area arm around arrive art ask away baby back bad bag ball band bank bar base basket bath beach bear beat beautiful because become bed before begin behind believe below best better between beyond big bird black blame blue board boat body book born both bottle bottom box boy bread break bright bring brother brown build burn business busy buy call calm camera car care carry case cat catch cause center certain chair chance change chase cheap check chime child choice church city class clean clear climb close cloud coast coat cold color come common company complete computer control cook cool copy corner country course cover crash create crime cross crowd cup cut dance dark date daughter day dead deal dear death deep delight desk die dime different dinner doctor dog door down draw dream dress drink drive drop dry during each early easy eat edge egg eight either else end energy enough even evening ever every example eye face fact fall family far farm fast father fear feel few field fight file fill film find fine fire first fish five flight floor flower fly follow food foot force form four free fresh friend front full fun game garden get girl give glad glass go gold good grass great green grime grow guess hair half hand hang happen happy hard hat hate have head hear heart heat heavy help here high hill hit hold home hope horse hot house how however huge human hundred hunt hurry hurt ice idea important inside into job join jump just keep key kid kill kind king kitchen know land language large last late later laugh law lay lead learn leave left leg less let letter life light like lime line list little live local long look lose lot love low lunch machine made main make man many market matter may maybe mean meet member men middle might mile milk mime mind minute miss money month moon more morning most mother mountain mouth move movie much music must name near need never new next nice night north not note nothing now number offer office often oil old once one only open order other our out outside over own page paper parent part party pass past pay people perhaps person phone pick picture piece place plan plant play please point police poor position possible power practice prepare present press pretty price prime problem process produce program project protect prove provide public pull push put question quick quiet quite race radio rain raise reach read ready real reason red remember repeat rest return rhyme rice rich ride right ring rise river road rock role room round rule run safe said same save saw say school science sea season seat second see seem sell send sense service set seven several shake share ship shoe shop short should show side sight sign simple since sing single sister sit six size skin sky sleep slime slow small smile snow social some son song soon sound south space speak special speed spend sport spring stand star start state stay step still stop store story street strong student study such summer sun sure system table take talk tall teach team tell ten test than thank that their them then there these they thing think third this those though thought thousand three through throw tight time today together tomorrow tonight too took top total touch town tree trip trouble true try turn two type under until upon use very view wait walk wall want war warm watch water way wear week well went were west what when where which while white who whole why wide wife will win wind window winter wish with within without woman wonder word work world would write wrong yard year yes yet you young your`.split(/\s+/);

function normalize(word: string): string {
  const clean = word.toLowerCase().replace(/[^a-z]/g, "");
  if (clean.length > 2 && clean.endsWith("e") && !/[aeiouy]e$/.test(clean)) {
    return clean.slice(0, -1);
  }
  return clean;
}

export function rhymeKey(word: string, mode: RhymeMode): string {
  const clean = normalize(word);
  if (!clean) return "";
  if (mode === "near") {
    const groups = clean.match(/[aeiouy]+/g);
    return (groups?.[groups.length - 1] ?? clean.slice(-2)).replace(/y/g, "i");
  }
  const index = clean.search(/[aeiouy]+[^aeiouy]*$/);
  const tail = index >= 0 ? clean.slice(index) : clean.slice(-2);
  if (tail === "y") return clean.slice(-2).replace(/y/g, "i");
  return tail.replace(/y/g, "i");
}

function suffixScore(word: string, query: string): number {
  let score = 0;
  let left = word.length - 1;
  let right = query.length - 1;
  while (left >= 0 && right >= 0 && word[left] === query[right]) {
    score += 1;
    left -= 1;
    right -= 1;
  }
  return score;
}

export function findRhymes(word: string, mode: RhymeMode): string[] {
  const clean = word.trim().toLowerCase();
  const key = rhymeKey(clean, mode);
  if (!key) return [];
  return WORDS.filter(
    (entry) => entry !== clean && rhymeKey(entry, mode) === key,
  )
    .sort((a, b) =>
      mode === "near"
        ? suffixScore(b, clean) - suffixScore(a, clean) ||
          a.length - b.length ||
          a.localeCompare(b)
        : a.length - b.length || a.localeCompare(b),
    )
    .slice(0, 80);
}

export const RHYME_WORD_COUNT = WORDS.length;
