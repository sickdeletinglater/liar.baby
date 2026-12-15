import type { Tool } from "@/lib/tools";

export const developerTools: Tool[] = [
  {
    slug: "cron-builder",
    name: "Cron Builder",
    seoTitle: "Cron Builder – Build and Read Cron Schedules",
    tagline: "Build a cron schedule.",
    description:
      "Build a five-field cron expression, read it in plain English and see the next five runs. Presets cover the common schedules, and every check uses your time zone.",
    category: "developer",
    keywords: ["cron builder", "cron expression", "cron schedule", "cron generator", "crontab"],
    faq: [
      {
        q: "Which cron syntax does this use?",
        a: "Standard five-field cron: minute, hour, day of month, month and day of week. Lists, ranges, steps and month or weekday names work.",
      },
      {
        q: "Does day of month or day of week win?",
        a: "When both are restricted, cron runs when either one matches. When one is *, the other controls the day.",
      },
      {
        q: "Which timezone are the next runs in?",
        a: "Your local timezone. Change the schedule in your own cron service if it uses UTC.",
      },
    ],
  },
  {
    slug: "request-builder",
    name: "Request Builder",
    seoTitle: "Request Builder – Compose and Send HTTP Requests",
    tagline: "Send a request and see the response.",
    description:
      "Build a request with a method, URL, query parameters, headers and body. Send it and read the status, headers, body, size and time.",
    category: "developer",
    keywords: [
      "http request builder",
      "api request",
      "curl generator",
      "http client",
      "request tester",
    ],
    faq: [
      {
        q: "Where does the request come from?",
        a: "This browser. The target server must allow cross-origin requests, or the browser blocks the response.",
      },
      {
        q: "Can I send a body with GET?",
        a: "No. GET and HEAD do not send a body from this tool. Use POST, PUT, PATCH or DELETE.",
      },
      {
        q: "Can I repeat the request in curl?",
        a: "Yes. Every field you set is shown, so you can copy the method, URL, headers and body into curl.",
      },
    ],
  },
  {
    slug: "tailwind-cheatsheet",
    name: "Tailwind Cheat Sheet",
    seoTitle: "Tailwind Cheat Sheet – Classes and CSS",
    tagline: "Search Tailwind classes and copy them.",
    description:
      "Search a built-in Tailwind CSS reference by class, CSS property or example. Filter by category and copy the class you need.",
    category: "developer",
    keywords: [
      "tailwind cheatsheet",
      "tailwind classes",
      "tailwind css reference",
      "tailwind utility",
      "css classes",
    ],
    faq: [
      {
        q: "Does this use Tailwind v4?",
        a: "The reference lists default utility classes. Most names are the same in v3 and v4; custom theme names can differ.",
      },
      {
        q: "Does it load a stylesheet?",
        a: "No. It is a text reference. The page is already styled with Tailwind.",
      },
      {
        q: "Can I copy several classes?",
        a: "Use Copy on each row, then paste the classes into your markup.",
      },
    ],
  },
  {
    slug: "cert-decoder",
    name: "Certificate Decoder",
    seoTitle: "Certificate Decoder – Inspect X.509 Certificates",
    tagline: "Decode a certificate.",
    description:
      "Decode a PEM certificate or certificate request. See the subject, issuer, validity, key, extensions, alternative names and fingerprints.",
    category: "developer",
    keywords: [
      "certificate decoder",
      "x509 decoder",
      "pem decoder",
      "ssl certificate",
      "certificate inspector",
    ],
    faq: [
      {
        q: "Does this verify the signature?",
        a: "No. It decodes the certificate. The signature is shown as an algorithm but is not checked.",
      },
      {
        q: "Which inputs work?",
        a: "PEM certificates, trusted certificate blocks, certificate requests and base64 DER.",
      },
      {
        q: "Can I decode a chain?",
        a: "Yes. Paste each certificate block in turn and decode them one after another.",
      },
    ],
  },
  {
    slug: "subnet-calc",
    name: "Subnet Calculator",
    seoTitle: "Subnet Calculator – IPv4 CIDR, Mask and Host Range",
    tagline: "Work out the network, mask and hosts for an IPv4 address.",
    description:
      "Enter an IPv4 address with a prefix, such as 192.168.1.10/24, to get the network address, broadcast, subnet mask, wildcard mask, usable host range and host count. It also shows the address class, the scope and a binary view of the address and mask.",
    category: "developer",
    keywords: [
      "subnet calculator",
      "cidr calculator",
      "ipv4 subnet",
      "netmask calculator",
      "host range",
      "wildcard mask",
    ],
    faq: [
      {
        q: "What does /24 mean?",
        a: "The prefix length: the number of leading bits that belong to the network. /24 leaves 8 bits for hosts, so 254 usable addresses.",
      },
      {
        q: "Does it handle /31 and /32?",
        a: "Yes. /31 is a point-to-point link with 2 usable addresses and /32 is a single host, as RFC 3021 says.",
      },
      {
        q: "Can I split a network into smaller subnets?",
        a: "It shows one network at a time. Pick a longer prefix to see the subnet that holds your address.",
      },
    ],
  },
  {
    slug: "query-string",
    name: "Query String Parser",
    seoTitle: "Query String Parser – URL Parts and Parameters",
    tagline: "Read the parts and parameters of a URL.",
    description:
      "Paste a URL or a query string to get the protocol, host, path and hash, and every parameter in a table. Copy a decoded value, drop a parameter to get a clean URL, or encode and decode one value.",
    category: "developer",
    keywords: [
      "query string parser",
      "url parser",
      "url parameters",
      "decode url",
      "utm builder",
    ],
    faq: [
      {
        q: "What happens with a repeated key?",
        a: "Each pair gets its own row, so ?tag=a&tag=b shows two rows and neither is lost.",
      },
      {
        q: "Does a plus sign mean a space?",
        a: "In a query string, yes. The decoded value shows the space, and the rebuilt URL keeps the encoded form.",
      },
      {
        q: "Can I remove tracking parameters?",
        a: "Yes. Delete a row and the clean URL updates. Keep the hash at the end if the page uses anchors.",
      },
    ],
  },
  {
    slug: "json-to-typescript",
    name: "JSON to TypeScript",
    seoTitle: "JSON to TypeScript – Generate Types From JSON",
    tagline: "Turn a JSON sample into TypeScript types.",
    description:
      "Paste JSON and get interfaces or type aliases, with nested types named for you. Similar objects in an array merge into one type, and a key that only appears in some items becomes optional.",
    category: "developer",
    keywords: [
      "json to typescript",
      "json to interface",
      "generate types",
      "typescript types",
      "json sample",
      "ts interface",
    ],
    faq: [
      {
        q: "How are array items handled?",
        a: "Objects in the same array merge into one type. A key that is missing from one item becomes optional.",
      },
      {
        q: "Can I change the root name?",
        a: "Yes. Type the name you want, and nested types take that name plus the field name.",
      },
      {
        q: "Does it understand dates or enums?",
        a: "No. JSON has no date type, so a date arrives as a string. Change the type by hand when you need something narrower.",
      },
    ],
  },
  {
    slug: "ulid-generator",
    name: "ULID Generator",
    seoTitle: "ULID Generator – Sortable Unique IDs",
    tagline: "Generate sortable ULIDs in the browser.",
    description:
      "Make ULIDs from a 48-bit timestamp and 80 random bits, written in Crockford base32. Generate up to 100 at once, keep them in order within the same millisecond, then copy or download the list.",
    category: "developer",
    keywords: ["ulid generator", "sortable id", "crockford base32", "unique id", "ulid"],
    faq: [
      {
        q: "How is a ULID different from a UUID?",
        a: "The first 10 characters hold the time, so ULIDs sort by creation time. A UUID v4 has no time in it.",
      },
      {
        q: "What does monotonic do?",
        a: "Inside the same millisecond the random part goes up by one, so the order of the list never goes backwards.",
      },
      {
        q: "Is the time shown?",
        a: "Yes. Each row decodes the timestamp that is stored in the first 10 characters.",
      },
    ],
  },
  {
    slug: "gitignore-builder",
    name: "Gitignore Builder",
    seoTitle: "Gitignore Builder – Combine Presets Into One File",
    tagline: "Build a .gitignore from presets for your stack.",
    description:
      "Tick the tools you use and get one .gitignore with the usual rules for Node, Next.js, Python, Go, Rust, Java, editors, operating systems and env files. Copy the file or download it.",
    category: "developer",
    keywords: [
      "gitignore generator",
      "gitignore builder",
      "gitignore template",
      "node gitignore",
      "env gitignore",
    ],
    faq: [
      {
        q: "Does it overwrite my existing file?",
        a: "No. It only makes the text. Copy or download it and put it in the repository root.",
      },
      {
        q: "Why keep .env.example?",
        a: "That line starts with ! so Git keeps the example file. Real .env files stay ignored.",
      },
      {
        q: "Can I edit the result?",
        a: "Yes. The file is plain text, so add or remove lines after you copy it.",
      },
    ],
  },
  {
    slug: "jwt-signer",
    name: "JWT Signer",
    seoTitle: "JWT Signer – Create an HS256 Token",
    tagline: "Sign a JSON payload as a JWT with HS256.",
    description:
      "Edit the header and payload, add a secret and get a signed HS256 token from the Web Crypto API. The page shows the token and any issued and expiry times it finds.",
    category: "developer",
    keywords: ["jwt signer", "create jwt", "hs256", "sign token", "json web token"],
    faq: [
      {
        q: "Which algorithm is used?",
        a: "HS256, which is HMAC with SHA-256. The header must say HS256 or the page refuses to sign.",
      },
      {
        q: "Is the secret safe here?",
        a: "It stays in the tab and is never sent. A browser page is still a weak place for a production key, so use a test secret.",
      },
      {
        q: "Why is there no RS256 option?",
        a: "RS256 needs a private key file, and this tool signs with a shared secret only. Use your server for key-pair signing.",
      },
    ],
  },
  {
    slug: "fake-data",
    name: "Fake Data Generator",
    seoTitle: "Fake Data Generator – Test Names, Emails and Addresses",
    tagline: "Make fake people for tests and designs.",
    description:
      "Generate up to 200 rows of fake names, usernames, emails, phone numbers, companies, addresses and dates. Take the rows as JSON or CSV and download the file.",
    category: "developer",
    keywords: ["fake data generator", "test data", "dummy data", "mock data", "sample csv"],
    faq: [
      {
        q: "Is any of this real?",
        a: "No. The names, addresses and phone numbers are invented. Phone numbers use the 555 range that is kept for fiction.",
      },
      {
        q: "Can I get a repeatable set?",
        a: "The page makes fresh rows each time. Save the JSON or CSV when you need the same data again.",
      },
      {
        q: "Which format should I pick?",
        a: "JSON for code and API mocks, CSV for a spreadsheet or a database import.",
      },
    ],
  },
  {
    slug: "semver-compare",
    name: "Semver Comparator",
    seoTitle: "Semver Comparator – Compare Versions and Ranges",
    tagline: "Compare two versions and test a range.",
    description:
      "See which of two semantic versions is higher and check a version against a range such as ^1.2.0, ~1.2.3, 1.x or a hyphen range. Prereleases compare part by part.",
    category: "developer",
    keywords: ["semver compare", "version compare", "semver range", "npm version", "version checker"],
    faq: [
      {
        q: "Which range syntax works?",
        a: "Caret, tilde, comparison operators, wildcards, hyphen ranges and || groups, as npm reads them.",
      },
      {
        q: "Do prereleases count?",
        a: "A prerelease is lower than the same version without one. The page compares the parts one by one.",
      },
      {
        q: "Is a build tag used?",
        a: "No. Text after a plus is a build tag and does not change the order, as the semver spec says.",
      },
    ],
  },
  {
    slug: "chmod-calc",
    name: "Chmod Calculator",
    seoTitle: "Chmod Calculator – File Permission Converter",
    tagline: "Turn file permissions into chmod codes.",
    description:
      "Tick read, write and execute for owner, group and other to get the octal mode and the symbolic string. Type a mode such as 755 or rwxr-xr-x to set the boxes.",
    category: "developer",
    keywords: [
      "chmod calculator",
      "file permissions",
      "unix permissions",
      "755",
      "rwx",
      "octal permissions",
    ],
    faq: [
      {
        q: "What does 755 mean?",
        a: "Owner can read, write and run; group and other can read and run. The digits are 4 for read, 2 for write and 1 for run.",
      },
      {
        q: "Should a file be 777?",
        a: "Almost never. It lets every user on the machine write to the file.",
      },
      {
        q: "Does the calculator change any file?",
        a: "No. It only shows the mode and a command to copy. You run the command yourself.",
      },
    ],
  },
  {
    slug: "wifi-qr",
    name: "Wi-Fi QR Code",
    seoTitle: "Wi-Fi QR Code – Join a Network With a Scan",
    tagline: "Make a QR code that joins a Wi-Fi network.",
    description:
      "Enter the network name, password and security type to get a Wi-Fi QR code. A phone camera can then join the network without typing the password. Save the code as PNG or SVG.",
    category: "developer",
    keywords: ["wifi qr code", "share wifi", "wifi qr generator", "network qr", "guest wifi"],
    faq: [
      {
        q: "Which security types work?",
        a: "WPA/WPA2, WEP and open networks. Most home routers use WPA/WPA2.",
      },
      {
        q: "Can I print the code for guests?",
        a: "Yes. The SVG stays sharp at any size, and the PNG is fine for a normal print.",
      },
      {
        q: "Is the password hidden?",
        a: "No. The QR code holds the password in plain text, so anyone who scans it can join. Do not post it in public.",
      },
    ],
  },
  {
    slug: "vcard-qr",
    name: "vCard QR Code",
    seoTitle: "vCard QR Code – Contact Details in a Scan",
    tagline: "Make a QR code with your contact details.",
    description:
      "Fill in a name, company, phone, email, website and address to get a vCard 3.0 QR code. A phone can add the contact with one scan. Save the code as PNG or SVG.",
    category: "developer",
    keywords: ["vcard qr", "contact qr code", "business card qr", "qr contact", "vcard generator"],
    faq: [
      {
        q: "Which vCard version is used?",
        a: "vCard 3.0, which phones and contact apps read widely.",
      },
      {
        q: "What if the code will not scan?",
        a: "Shorten the address or leave the optional fields empty. A long payload makes the modules smaller.",
      },
      {
        q: "Can I use the code on a business card?",
        a: "Yes. Use the SVG for print so the edges stay sharp.",
      },
    ],
  },
  {
    slug: "email-signature",
    name: "Email Signature Generator",
    seoTitle: "Email Signature Generator – Clean HTML Signature",
    tagline: "Build a clean HTML email signature.",
    description:
      "Fill in your name, title, company, phone, email and site to get a table-based HTML signature that holds up in email clients. Add an optional photo URL, copy the HTML and paste it into your mail settings.",
    category: "developer",
    keywords: [
      "email signature generator",
      "html signature",
      "email footer",
      "signature template",
      "business signature",
    ],
    faq: [
      {
        q: "Why a table?",
        a: "Many email clients ignore modern layout CSS. A small table renders the same in more clients.",
      },
      {
        q: "Does the photo upload?",
        a: "No. Give a URL that is already online, because the signature only holds a link to the image.",
      },
      {
        q: "How do I add it to Gmail?",
        a: "Copy the HTML, open the Gmail settings, find the signature box and paste. Use the HTML view if your client has one.",
      },
    ],
  },
  {
    slug: "utm-builder",
    name: "UTM Link Builder",
    seoTitle: "UTM Link Builder – Tag Campaign Links",
    tagline: "Tag a link with UTM campaign parameters.",
    description:
      "Add a source, medium and campaign to a URL, with optional term and content, and get a clean tagged link. The page checks the URL, replaces old tags and warns about missing fields.",
    category: "developer",
    keywords: [
      "utm builder",
      "utm link generator",
      "campaign tracking",
      "utm parameters",
      "marketing link",
    ],
    faq: [
      {
        q: "Which values are changed?",
        a: "Spaces become underscores, letters are lowercased and symbols outside the safe set are dropped.",
      },
      {
        q: "What happens to tags already in the link?",
        a: "The five utm_ parameters are replaced. Other parameters stay as they are.",
      },
      {
        q: "Does it shorten the link?",
        a: "No. It only adds parameters. Use your own shortener after you copy the link.",
      },
    ],
  },
  {
    slug: "float-bits",
    name: "Float Bit Inspector",
    seoTitle: "Float Bit Inspector – IEEE 754 Sign, Exponent and Mantissa",
    tagline: "See how a number is stored as a float.",
    description:
      "Type a decimal value to see the sign bit, exponent and mantissa for both 32-bit and 64-bit floats, plus the hex form and the stored value. Infinity and NaN work too.",
    category: "developer",
    keywords: ["ieee 754", "float bits", "floating point converter", "mantissa", "exponent", "hex float"],
    faq: [
      {
        q: "Why does 0.1 not look exact?",
        a: "0.1 has no exact binary fraction, so the stored value is the nearest float. The extra bits show why a sum such as 0.1 + 0.2 drifts.",
      },
      {
        q: "What is the bias for?",
        a: "The exponent is stored with a bias added: 127 for 32-bit and 1023 for 64-bit. Subtract it to get the real power of two.",
      },
      {
        q: "Why is the 32-bit value different?",
        a: "A float32 keeps 23 mantissa bits, not 52, so it rounds sooner.",
      },
    ],
  },
  {
    slug: "string-escape",
    name: "String Escaper",
    seoTitle: "String Escaper – Escape Text for Code and SQL",
    tagline: "Escape text for JSON, JavaScript, Python or SQL.",
    description:
      "Turn quotes, backslashes, newlines and control characters into a safe string literal for JSON, JavaScript, Python or SQL, or reverse the escapes. Copy the result.",
    category: "developer",
    keywords: ["string escape", "escape quotes", "json escape", "python escape", "sql escape"],
    faq: [
      {
        q: "How does SQL mode escape?",
        a: "It doubles every single quote, which is the standard SQL way. Use a prepared statement in real code.",
      },
      {
        q: "What does unescape do?",
        a: "It turns escape codes such as \\n, \\u00e9 and \\x41 back into characters.",
      },
      {
        q: "Does it add the outer quotes?",
        a: "No. It gives the inside of the literal, so you can place it in your own quotes or template.",
      },
    ],
  },
  {
    slug: "yaml-json",
    name: "YAML to JSON",
    seoTitle: "YAML to JSON – Convert YAML and JSON Both Ways",
    tagline: "Convert YAML to JSON, or JSON to YAML.",
    description:
      "Paste YAML to get JSON, or paste JSON to get YAML. A syntax error points at the line and column that broke it, so a broken config file is easy to find. Copy the result or download it as a file.",
    category: "developer",
    keywords: [
      "yaml to json",
      "json to yaml",
      "yaml converter",
      "yaml parser",
      "convert yaml",
    ],
    faq: [
      {
        q: "Why did my comments disappear?",
        a: "JSON has no comments, so they are dropped on the way from YAML to JSON. YAML to JSON also flattens anchors and merge keys into plain values.",
      },
      {
        q: "Does it read multi-document YAML?",
        a: "It reads the first document in the file. Split a file with several documents on the --- line and convert them one at a time.",
      },
      {
        q: "Which JSON style does it write?",
        a: "Two-space indentation, keys in the order you wrote them. YAML output uses two spaces and no line wrapping.",
      },
    ],
  },
  {
    slug: "xml-formatter",
    name: "XML Formatter",
    seoTitle: "XML Formatter – Format, Indent and Minify XML",
    tagline: "Indent or minify an XML document.",
    description:
      "Format XML with two or four spaces per level, or minify it to one line. The parser reports the line and column of a broken tag, and the result shows how many bytes you saved.",
    category: "developer",
    keywords: ["xml formatter", "format xml", "xml beautifier", "minify xml", "xml indentation"],
    faq: [
      {
        q: "What makes XML invalid?",
        a: "One unclosed tag is enough. Every element needs a closing tag or a self-closing slash, and attribute values need quotes.",
      },
      {
        q: "Does it change my data?",
        a: "No. It only changes whitespace between tags. Whitespace inside a text node is kept when you tick the keep box.",
      },
      {
        q: "Is the document sent anywhere?",
        a: "No. The browser parses it on your machine with its own XML parser.",
      },
    ],
  },
  {
    slug: "code-minifier",
    name: "Code Minifier",
    seoTitle: "Code Minifier – Minify CSS, JavaScript and HTML",
    tagline: "Minify or beautify CSS, JavaScript and HTML.",
    description:
      "Cut comments and spare whitespace from CSS, JavaScript or HTML, or lay the code back out with clean indentation. Strings and regexes stay intact and the size change is shown in bytes.",
    category: "developer",
    also: ["text"],
    keywords: [
      "code minifier",
      "minify css",
      "minify javascript",
      "minify html",
      "beautify code",
    ],
    faq: [
      {
        q: "Does it rename variables?",
        a: "No. The pass is conservative: it removes comments and spare whitespace and keeps names. A build minifier such as esbuild or terser renames and folds code, which makes it much smaller.",
      },
      {
        q: "Does it break JavaScript?",
        a: "The tool keeps the line breaks in JavaScript, because a newline can end a statement. Keep a copy of the source and test the result before you ship it.",
      },
      {
        q: "Which parts are left alone?",
        a: "HTML keeps the inside of script, style, pre and textarea blocks. CSS and JavaScript strings are copied as they are.",
      },
    ],
  },
  {
    slug: "json-schema",
    name: "JSON Schema Generator",
    seoTitle: "JSON Schema Generator – Infer a Draft-07 Schema",
    tagline: "Make a JSON Schema from a JSON sample.",
    description:
      "Paste a JSON sample and get a draft-07 schema with types, required keys, array items and common formats such as email, date-time and uri. Object shapes that repeat become definitions and are linked with $ref.",
    category: "developer",
    keywords: [
      "json schema generator",
      "json schema",
      "infer schema",
      "json validation",
      "draft-07",
    ],
    faq: [
      {
        q: "Is every key required?",
        a: "In the schema, yes. One sample cannot show that a key is sometimes missing, so remove the keys you need to make optional from the required list.",
      },
      {
        q: "How are formats guessed?",
        a: "From the shape of the string: an email address, an ISO date, a date-time or a URI. Other strings stay plain strings with no format.",
      },
      {
        q: "Why draft-07?",
        a: "It is the version that the widest set of validators still reads. Change the $schema line when your tool needs a newer draft.",
      },
    ],
  },
  {
    slug: "license-generator",
    name: "License Generator",
    seoTitle: "License Generator – MIT, Apache, GPL and More",
    tagline: "Fill a licence with your name and year.",
    description:
      "Pick a licence, set the year and the copyright holder, and get the full text of MIT, Apache 2.0, BSD 3-Clause, GPL 3.0, MPL 2.0 or the Unlicense. Copy it or download it as a LICENSE file.",
    category: "developer",
    keywords: [
      "license generator",
      "mit license",
      "apache license",
      "gpl license",
      "open source license",
      "license file",
    ],
    faq: [
      {
        q: "Which licence should I pick?",
        a: "MIT is short and permissive and fits most small libraries. Apache 2.0 adds a patent grant. GPL 3.0 is copyleft and needs you to publish the source of a fork.",
      },
      {
        q: "Is the text the official one?",
        a: "Yes. MIT, BSD, Apache, GPL and MPL come from their published text. Only the year and the holder are filled in.",
      },
      {
        q: "Where does the file go?",
        a: "Put LICENSE in the root of the repository. GitHub then shows the licence on the project page.",
      },
    ],
  },
  {
    slug: "punycode",
    name: "Punycode Converter",
    seoTitle: "Punycode Converter – International Domain Names",
    tagline: "Turn a Unicode domain into its xn-- form, or back.",
    description:
      "Convert a domain between Unicode and punycode with the RFC 3492 rules, one label at a time. See the ASCII form, the Unicode form and the URL the browser builds.",
    category: "developer",
    also: ["text"],
    keywords: ["punycode", "idn converter", "xn-- domain", "international domain", "domain to ascii"],
    faq: [
      {
        q: "What is punycode?",
        a: "A way to write a domain with letters outside ASCII as plain ASCII, marked with an xn-- prefix. It lets an old system carry the name.",
      },
      {
        q: "Why does an xn-- link look odd?",
        a: "The browser shows the Unicode form for most scripts. Some look alike letters are kept as xn-- on purpose, so a spoofed name is easier to spot.",
      },
      {
        q: "Which characters are allowed?",
        a: "Letters, digits and the hyphen. Upper case is folded to lower case, which DNS does anyway.",
      },
    ],
  },
  {
    slug: "user-agent",
    name: "User Agent Parser",
    seoTitle: "User Agent Parser – Read a Browser and Device String",
    tagline: "Read a user agent string.",
    description:
      "Paste a user agent string, or read the one this browser sends, to see the browser, version, engine, operating system, device type and mobile flag. Sample strings cover the common cases.",
    category: "developer",
    keywords: [
      "user agent parser",
      "user agent string",
      "ua parser",
      "browser detection",
      "navigator useragent",
    ],
    faq: [
      {
        q: "Can I trust the result?",
        a: "It is a hint only. A browser can send any string it likes, and a bot often copies a real one. Do not use it to grant access.",
      },
      {
        q: "Why is the version reduced?",
        a: "Chrome, Firefox and Safari send a frozen or shortened version on purpose, to make fingerprinting harder. The page shows what the string holds.",
      },
      {
        q: "Is my string sent anywhere?",
        a: "No. The parse runs in the page. Nothing is stored and nothing leaves your browser.",
      },
    ],
  },
];
