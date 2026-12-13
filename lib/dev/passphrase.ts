const RAW_WORDS = `able above acid acorn actor adapt admit adult after again agent agree ahead alarm
album alert alien align alive allow alone along alter amber amount anchor angle animal answer anvil
apple apron arch arena argue armor army arrow artist aside asset atlas atom attic audio august aunt
author autumn avatar awake axis azure badge bagel baker balance ballad balloon bamboo banana band bank
banner barrel basic basin basket batch bath beach beacon bean bear beard beast beech begin bell belt
bench berry bike bird birth biscuit black blade blank blast blend blink block bloom blue board boat
body bolt bone bonus book boot border bottle bottom bounce bowl brain branch brave bread break breeze
brick bridge brief bright bring broad bronze brook brush bucket bud buffalo build bulb bull bundle
bunny burst bush butter button cabin cable cactus cage cake camel camera camp canal candle candy cane
canoe canvas cape captain card cargo carpet carrot cart case cash castle catch cave cedar cell cement
center chain chair chalk change channel chapter charm chart chase cheese chef cherry chess chest
chicken chief child chili chip choir church cider cinema circle city clam clamp clay clean clear clerk
click cliff climb clinic clock close cloth cloud clover club coach coast coat cocoa code coffee coin
cold collar color comet comic compass cone cookie cool copper coral cord cork corn corner cost cotton
couch count country course court cover crab crack craft crane crash crate crawl cream creek crew
cricket crisp crop cross crow crowd crown cruise crumb crystal cube cucumber cup curl current curve
cushion custom cycle daisy dance danger dark dart dash data date dawn deal deck deep deer delta denim
desk dessert detail diamond diary dice diet digital dime dine dinner dish dive dock doctor dollar
dolphin dome donkey door double dough dove dozen draft dragon drama draw dream dress drift drill drink
drive drop drum duck dune dusk dust duty eagle early earth east easy echo eclipse edge edit eight
elbow elder electric element elephant elevator elf elk elm ember emerald empty engine enjoy entry
envelope equal error essay estate evening event exact exit eye fabric face fact factory fade fairy
faith falcon fall family farm fast father faucet fault favor feather feed feel fellow fence fern ferry
fever fiber field fig fight file fill film final find fine finger finish fire firm first fish fist
five flag flame flash flat flax flee flight float flock flood floor flour flow flower fluid flute foam
fog foil fold folk food foot forest fork form fort fossil foster fountain four fox frame free fresh
friend frog front frost fruit fuel full fun fur future gadget gain galaxy game gap garage garden garlic
gate gather gem gentle gift ginger glacier glad glass glide globe glove glow gold goose gown grain
grand grape grass grave green grid grill grip group grove guard guess guest guide guitar gulf habit
hair half hall hammer hand handle happy harbor harvest hat hatch hawk hay head hear heart heat hedge
height helmet herb hero hill hive hold hole honey hood hook hope horn horse host hotel hour house hub
human humor hunt hut ice idea image inch index ink inner input iron island ivory jack jade jar jazz
jelly jewel job join joke journey judge juice jump jungle junior keep kettle key kick kind king kite
kitten knee knife knot lace ladder lake lamb lamp land lane lantern lap large laser last latch late
laugh lawn layer lead leaf lean learn leather left lemon lens level life light lily lime line link
lion lip list little live lizard load loaf loan lock log long look loop lotus loud love luck lucky
lumber lunar lunch magnet mail main maker mall mango maple marble march mask mat match meadow meal
mean meat medal melon menu metal middle milk mill mind mine mint minute mirror miss mix model mold
moon more moss most motor mount mouse mouth move mud muffin music nail name napkin net news night
noble node noise noon north nose note novel nurse nut oak ocean odd offer office oil olive once onion
open opera orange orbit order organ oven owl own pace pack page paint pair palm pan paper park part
party pasta paste path pause pea peach pear pen pencil pepper pet photo piano pick picnic pie piece
pig pile pilot pine pink pipe plan plant plate play plum pocket poem point pond pony pool port post
pot potato pound power press price pride print prize pump punch puppy purse puzzle quilt quote
rabbit race rack radio rail rain rake ramp ranch rat ray reach read reed reef rest rice ride ridge
ring rise river road roast robe robin rock rod roof room root rope rose round row royal rug rule run
sail salt sand satin sauce scale scarf school sea seal seat seed self sell send serve set shade
shadow shell shelf ship shirt shoe shop shore short show side sign silk silver sing sink site six
size skate sketch ski skin skirt sky slate sled sleep slice slide slime small smile smoke snack snail
snake snow soap sock sofa soft soil song sort soup south space spade spare spark speed spice spin
spoon sport spot spray spring sprout square stack staff stage stair stamp stand star steam steel stem
step stick stitch stone stool stop store storm story stove straw stream street string strong study
stump style sugar suit summer sun sunny surf sweet swift swim table tag tail take talk tall tank tape
task tea teach team tent term test text thank theme thick thin thread three thumb tide tiger tile time
tin tiny tip toast toe tomato tone tool tooth top torch total tour town toy track trade trail train
tree trip truck true trumpet trunk trust truth tube tulip tune tunnel turn turtle twin twist type
uncle under union unit up urban use van vase vast vault vein velvet vibe view vine violet visit voice
vote wagon wait walk wall wand want warm wash wasp watch water wave wax way weak wear web week well
west whale wheat wheel when while whip white wide wild willow wind window wine wing wink wire wise
wish wolf wood wool word work world worm wrap wrist write yard yarn year yellow yield young zebra zero
zone`;

const WORDS = Array.from(new Set(RAW_WORDS.split(/\s+/).filter(Boolean)));
const BITS_PER_WORD = Math.log2(WORDS.length);

export type PassphraseOptions = {
  words: number;
  separator: string;
  capitalise: boolean;
  number: boolean;
};

function randomIndex(max: number): number {
  const limit = Math.floor(4294967296 / max) * max;
  const buffer = new Uint32Array(1);
  let value = 0;
  do {
    crypto.getRandomValues(buffer);
    value = buffer[0];
  } while (value >= limit);
  return value % max;
}

export function generatePassphrase(options: PassphraseOptions): { phrase: string; entropy: number } {
  const parts = Array.from({ length: Math.max(3, Math.min(10, options.words)) }, () => {
    const word = WORDS[randomIndex(WORDS.length)];
    return options.capitalise ? word.charAt(0).toUpperCase() + word.slice(1) : word;
  });
  if (options.number) parts.push(String(randomIndex(100)));
  const entropy = Math.round((options.words * BITS_PER_WORD + (options.number ? Math.log2(100) : 0)) * 10) / 10;
  return { phrase: parts.join(options.separator), entropy };
}

export const PASSPHRASE_WORD_COUNT = WORDS.length;
