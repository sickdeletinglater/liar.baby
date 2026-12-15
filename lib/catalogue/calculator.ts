import type { Tool } from "@/lib/tools";

export const calculatorTools: Tool[] = [
  {
    slug: "algebra-calc",
    name: "Algebra Calculator",
    seoTitle: "Algebra Calculator – Simplify, Factor and Solve",
    tagline: "Simplify, factor and solve expressions.",
    description:
      "Simplify, expand, factor and solve algebraic expressions, or find derivatives and integrals. mathjs and nerdamer handle the symbolic work.",
    category: "calculator",
    keywords: ["algebra calculator", "simplify expression", "factor polynomial", "solve equation", "derivative calculator"],
    faq: [
      {
        q: "Which operations are supported?",
        a: "Simplify, expand, factor, solve, derivative and integral. Pick an operation, enter an expression and press the action button.",
      },
      {
        q: "Which variable does it use?",
        a: "The variable field defaults to x. Change it for solve, derivative and integral when your expression uses another letter.",
      },
      {
        q: "Are the results exact?",
        a: "Results are symbolic where mathjs and nerdamer can give an exact form. Some expressions have no closed form and return an error.",
      },
    ],
  },
  {
    slug: "base-converter",
    name: "Base Converter",
    seoTitle: "Base Converter – Binary, Octal, Decimal and Hex",
    tagline: "Convert numbers between bases.",
    description:
      "Convert whole numbers between binary, octal, decimal, hexadecimal and any base up to 36. Copy each value and see the bit length.",
    category: "calculator",
    keywords: ["base converter", "binary to decimal", "hex converter", "octal converter", "base 36"],
    faq: [
      {
        q: "Which bases can I use?",
        a: "Any base from 2 to 36. Digits above 9 use the letters a to z.",
      },
      {
        q: "Does it convert fractions?",
        a: "No. This tool converts whole numbers. A leading minus sign is allowed.",
      },
      {
        q: "Is there a size limit?",
        a: "The tool uses BigInt, so large whole numbers keep their exact value.",
      },
    ],
  },
  {
    slug: "encoder",
    name: "Encoding Tools",
    seoTitle: "Encoding Tools – Text, Binary, Hex and Base64",
    tagline: "Convert text, binary, hex, Base64 and URL data.",
    description:
      "Read text, binary, hex, Base64 or URL-encoded input and see every common encoding. Copy the exact bytes as text, Base64, hex, binary, URL or HTML.",
    category: "calculator",
    keywords: ["encoding tools", "text to binary", "text to hex", "base64 encoder", "url encoder"],
    faq: [
      {
        q: "What does the tool do?",
        a: "It decodes one input format to bytes, then writes those bytes as UTF-8 text, Base64, hex, binary, URL encoding and HTML entities.",
      },
      {
        q: "Why does the text output show replacement characters?",
        a: "The bytes are not valid UTF-8. The byte formats keep the exact data; the text view cannot show every byte.",
      },
      {
        q: "Can I paste hex or Base64?",
        a: "Yes. Set the input format to hex, binary or Base64 and paste the bytes in that form.",
      },
    ],
  },
  {
    slug: "graph-calc",
    name: "Graph Calculator",
    seoTitle: "Graph Calculator – Plot Functions and Ranges",
    tagline: "Plot functions and read their values.",
    description:
      "Plot one or more functions of x on a canvas. Change the x and y ranges, zoom, add curves and read a table of values.",
    category: "calculator",
    keywords: ["graph calculator", "function plotter", "graphing calculator", "plot sin x", "math graph"],
    faq: [
      {
        q: "How many functions can I plot?",
        a: "Up to four functions at once. Each function gets its own colour.",
      },
      {
        q: "Which syntax should I use?",
        a: "Use x as the variable and standard mathjs syntax, such as sin(x), x^2 or 1/x.",
      },
      {
        q: "Why is part of a curve missing?",
        a: "The curve leaves the visible y range or has values that are not finite. Widen the range to see more.",
      },
    ],
  },
  {
    slug: "sci-calc",
    name: "Scientific Calculator",
    seoTitle: "Scientific Calculator – Trig, Logs and Powers",
    tagline: "Calculate with trig, logs and powers.",
    description:
      "A scientific calculator with degrees or radians, trig, logarithms, powers, factorials and a history tape. Type an expression or use the keypad.",
    category: "calculator",
    keywords: ["scientific calculator", "trig calculator", "log calculator", "scientific calculator online", "math keypad"],
    faq: [
      {
        q: "Does SIN use degrees or radians?",
        a: "Use the DEG and RAD switch. DEG converts trig functions; RAD uses radians.",
      },
      {
        q: "What is Ans?",
        a: "Ans holds the last result. Add it to the next expression from the Ans key.",
      },
      {
        q: "How many history items are kept?",
        a: "The last eight results stay in the history list. Click one to reuse its expression.",
      },
    ],
  },
  {
    slug: "time-calc",
    name: "Time Calculator",
    seoTitle: "Time Calculator – Timestamps, Durations and Zones",
    tagline: "Convert timestamps and compare time zones.",
    description:
      "Read Unix and ISO timestamps, add or subtract fixed durations, and convert a wall time between IANA time zones. See local, UTC and Unix forms.",
    category: "calculator",
    keywords: ["time calculator", "timestamp converter", "unix time", "time zone converter", "add time"],
    faq: [
      {
        q: "Which timestamps can I enter?",
        a: "ISO dates, common date strings, Unix seconds and Unix milliseconds. A four-digit value is read as a year.",
      },
      {
        q: "What does arithmetic add?",
        a: "Seconds, minutes, hours, days or weeks. Months and years are not fixed durations, so they are not offered.",
      },
      {
        q: "Which time zones are supported?",
        a: "Your local zone plus UTC and several common IANA zones. The browser supplies the zone rules.",
      },
    ],
  },
  {
    slug: "unit-converter",
    name: "Unit Converter",
    seoTitle: "Unit Converter – Length, Weight, Data and More",
    tagline: "Convert length, weight, temperature and more.",
    description:
      "Convert units for length, weight, temperature, data, speed, volume, area, time and pressure. Swap the units and copy the result.",
    category: "calculator",
    keywords: ["unit converter", "length converter", "weight converter", "temperature converter", "data converter"],
    faq: [
      {
        q: "Which categories are included?",
        a: "Length, weight, temperature, data, speed, volume, area, time and pressure.",
      },
      {
        q: "Are data units decimal or binary?",
        a: "Data units use 1024-based prefixes, so 1 KB is 1024 bytes.",
      },
      {
        q: "How does temperature work?",
        a: "Celsius, Fahrenheit and Kelvin use offsets, so the converter handles them separately from simple scale factors.",
      },
    ],
  },
  {
    slug: "aspect-ratio",
    name: "Aspect Ratio Calculator",
    seoTitle: "Aspect Ratio Calculator – Simplify a Ratio and Resize",
    tagline: "Find the ratio of any size, or the size that fits a ratio.",
    description:
      "Set a width and a height to get the simplified ratio, the decimal ratio and the size for a new width or height. Common ratios such as 16:9, 4:3 and 1:1 are one click away, and a preview box shows the shape.",
    category: "calculator",
    keywords: [
      "aspect ratio calculator",
      "ratio simplifier",
      "resize image ratio",
      "16:9 calculator",
      "screen ratio",
    ],
    faq: [
      {
        q: "How is the ratio simplified?",
        a: "Both sides are divided by their greatest common divisor. 1920 by 1080 becomes 16:9.",
      },
      {
        q: "What is the decimal ratio?",
        a: "Width divided by height, such as 1.778 for 16:9. It is useful in CSS and in player settings.",
      },
      {
        q: "Will the size match my video?",
        a: "Use a width or height that the codec likes, such as a multiple of 2 or 8. The table rounds the other side to a whole pixel.",
      },
    ],
  },
  {
    slug: "percentage-calc",
    name: "Percentage Calculator",
    seoTitle: "Percentage Calculator – Percent Of, Change and Increase",
    tagline: "Work out percents, shares and change in one place.",
    description:
      "Four small calculators on one card: find a percent of a number, find what percent one number is of another, find the percent change between two values, and add or remove a percent from a number. Each answer is easy to copy.",
    category: "calculator",
    keywords: [
      "percentage calculator",
      "percent change",
      "percent of a number",
      "discount calculator",
      "percentage increase",
    ],
    faq: [
      {
        q: "What is the difference between percent and percentage points?",
        a: "A move from 10% to 12% is 2 percentage points, but a 20% change. The change field shows the change as a percent.",
      },
      {
        q: "How many decimals are shown?",
        a: "Two by default. Start typing in a field and the other fields keep their values, so you can compare cases.",
      },
      {
        q: "Can I use it for a discount?",
        a: "Yes. Use the remove field: a 20% discount on 80 gives 64, and the add field shows the price before a discount.",
      },
    ],
  },
  {
    slug: "date-calc",
    name: "Date Calculator",
    seoTitle: "Date Calculator – Add Days to a Date and Find Duration",
    tagline: "Add days to a date, or count the days between two dates.",
    description:
      "Add or subtract days, weeks, months or years from a date, with the end of the month handled correctly. The second mode counts the days, weeks and working days between two dates and says which date comes first.",
    category: "calculator",
    keywords: [
      "date calculator",
      "add days to a date",
      "days between dates",
      "working days calculator",
      "date difference",
    ],
    faq: [
      {
        q: "How are months handled?",
        a: "31 January plus one month gives 28 February, or 29 February in a leap year. A month is not a fixed number of days.",
      },
      {
        q: "What counts as a working day?",
        a: "Monday to Friday, with no public holidays, because holiday dates differ by country.",
      },
      {
        q: "Why does my time zone not change the result?",
        a: "Dates are handled as calendar dates in UTC, so a clock change cannot add or remove a day.",
      },
    ],
  },
  {
    slug: "stupid-units",
    name: "Stupid Units",
    seoTitle: "Stupid Units – Absurd Unit Converter",
    tagline: "Convert metres into bananas, cats and stranger units.",
    description:
      "Convert between playful length, area, volume, mass, time and number units. See every unit at once and click a row to switch the source unit.",
    category: "calculator",
    keywords: [
      "stupid units",
      "funny unit converter",
      "banana unit",
      "absurd measurements",
      "unit converter",
    ],
    faq: [
      {
        q: "Are these real units?",
        a: "Some are historical or scientific. Many are jokes based on a real object's size.",
      },
      {
        q: "How is the value calculated?",
        a: "Each unit has a size in a base unit. The tool multiplies by the source size and divides by the target size.",
      },
      {
        q: "Which units cover the widest range?",
        a: "Length runs from the Planck length to the light year, so one value can span dozens of orders of magnitude.",
      },
    ],
  },
  {
    slug: "loan-calc",
    name: "Loan Calculator",
    seoTitle: "Loan Calculator – Monthly Payment and Interest",
    tagline: "Work out a monthly payment and the interest you pay.",
    description:
      "Enter the loan amount, rate and term to see the monthly payment, total interest and a year-by-year balance. Add an extra monthly payment to see how much sooner the loan ends.",
    category: "calculator",
    keywords: [
      "loan calculator",
      "mortgage calculator",
      "monthly payment",
      "amortisation",
      "loan interest",
      "repayment calculator",
    ],
    faq: [
      {
        q: "Does the calculator include fees?",
        a: "No. It models the amount, rate and term. Add any product fee to the loan amount.",
      },
      {
        q: "How does the extra payment work?",
        a: "The extra goes to the principal every month, so the balance falls faster and the term gets shorter.",
      },
      {
        q: "Why does my lender show a different payment?",
        a: "Lenders may round the payment, add insurance or use a different day count. Use this as a close estimate.",
      },
    ],
  },
  {
    slug: "interest-calc",
    name: "Compound Interest Calculator",
    seoTitle: "Compound Interest Calculator – Savings Growth",
    tagline: "See how savings grow with compound interest.",
    description:
      "Set a starting amount, a rate, a term and how often interest compounds to see the final balance and a year-by-year table. Add a monthly deposit to include regular saving.",
    category: "calculator",
    keywords: [
      "compound interest",
      "savings calculator",
      "interest growth",
      "investment calculator",
      "monthly deposit",
    ],
    faq: [
      {
        q: "When is the deposit added?",
        a: "At the end of each compounding period. A monthly deposit is split evenly across the periods.",
      },
      {
        q: "Is tax or inflation included?",
        a: "No. It shows the raw growth of the money at the rate you enter.",
      },
      {
        q: "What does compounding more often do?",
        a: "It adds interest more often, so the balance grows slightly faster at the same rate.",
      },
    ],
  },
  {
    slug: "vat-calc",
    name: "VAT Calculator",
    seoTitle: "VAT Calculator – Add or Remove VAT",
    tagline: "Add VAT to a price or take it out again.",
    description:
      "Add VAT at any rate or work backwards from a price that already includes it. See the net, VAT and gross amounts and copy the breakdown.",
    category: "calculator",
    keywords: [
      "vat calculator",
      "add vat",
      "remove vat",
      "reverse vat",
      "sales tax calculator",
      "net gross",
    ],
    faq: [
      {
        q: "Which rate should I use?",
        a: "Use the rate that applies in your country. The default is 20 percent.",
      },
      {
        q: "How is VAT removed?",
        a: "The gross amount is divided by one plus the rate, then the VAT is the difference to the gross.",
      },
      {
        q: "Does it round like an invoice?",
        a: "It rounds the shown amounts to two decimals. Your invoice system may round each line instead.",
      },
    ],
  },
  {
    slug: "fuel-calc",
    name: "Fuel Cost Calculator",
    seoTitle: "Fuel Cost Calculator – Trip Cost and Consumption",
    tagline: "Work out the fuel cost of a trip.",
    description:
      "Enter the distance, your consumption and the fuel price to see the litres used, the trip cost and the cost per 100 km. Switch between L/100 km, mpg and km/L.",
    category: "calculator",
    keywords: [
      "fuel cost calculator",
      "trip cost",
      "fuel consumption",
      "mpg calculator",
      "cost per mile",
      "petrol cost",
    ],
    faq: [
      {
        q: "Which distance unit does mpg use?",
        a: "Miles. L/100 km and km/L use kilometres.",
      },
      {
        q: "Is the tank size used?",
        a: "No. It works from consumption, so the result is the fuel the trip burns.",
      },
      {
        q: "Does it include other costs?",
        a: "Only fuel. Tolls and wear are not part of the result.",
      },
    ],
  },
  {
    slug: "salary-calc",
    name: "Salary Calculator",
    seoTitle: "Salary Calculator – Hourly, Monthly and Yearly Pay",
    tagline: "Turn a salary into hourly, weekly, monthly and yearly pay.",
    description:
      "Convert pay between hourly and yearly using your hours per week and weeks per year. See every period at once and copy the figures.",
    category: "calculator",
    keywords: [
      "salary calculator",
      "hourly to salary",
      "yearly to hourly",
      "pay converter",
      "wage calculator",
    ],
    faq: [
      {
        q: "Is this take-home pay?",
        a: "No. It converts gross pay. Tax and pension are not taken off.",
      },
      {
        q: "How is monthly pay calculated?",
        a: "The yearly figure is divided by 12, as most payroll systems do.",
      },
      {
        q: "What about overtime?",
        a: "Enter your normal hours only. Overtime at a higher rate is not modelled.",
      },
    ],
  },
  {
    slug: "bmi-calc",
    name: "Body Metrics Calculator",
    seoTitle: "BMI and BMR Calculator – Daily Calorie Needs",
    tagline: "Work out BMI, BMR and daily calories.",
    description:
      "Enter height, weight, age, sex and activity to see BMI with its range, resting energy use and daily calorie needs. The target row shows a cut, maintain and gain figure.",
    category: "calculator",
    keywords: [
      "bmi calculator",
      "bmr calculator",
      "tdee calculator",
      "calorie needs",
      "body mass index",
    ],
    faq: [
      {
        q: "Which formula is used?",
        a: "BMR uses the Mifflin-St Jeor equation. Daily needs multiply BMR by the activity factor.",
      },
      {
        q: "Does BMI suit athletes?",
        a: "Not always. Muscle weighs more than fat, so BMI can read high for a lean, muscular person.",
      },
      {
        q: "Are the calorie targets medical advice?",
        a: "No. They are rough estimates from a formula. Ask a doctor or dietitian for a plan.",
      },
    ],
  },
  {
    slug: "statistics-calc",
    name: "Statistics Calculator",
    seoTitle: "Statistics Calculator – Mean, Median and Regression",
    tagline: "Get the main statistics for a list of numbers.",
    description:
      "Paste numbers to see count, sum, mean, median, mode, variance, standard deviation and range. Switch to X and Y to fit a least-squares line and read r.",
    category: "calculator",
    keywords: [
      "statistics calculator",
      "mean median mode",
      "standard deviation",
      "variance calculator",
      "linear regression",
    ],
    faq: [
      {
        q: "Which standard deviation is shown?",
        a: "The sample figure, with n − 1 in the divisor.",
      },
      {
        q: "How is the mode found?",
        a: "The most frequent value. A tie between values is shown as none.",
      },
      {
        q: "What makes a regression invalid?",
        a: "X values with no spread, or fewer than two pairs. The tool says so when that happens.",
      },
    ],
  },
  {
    slug: "matrix-calc",
    name: "Matrix Calculator",
    seoTitle: "Matrix Calculator – Add, Multiply, Determinant, Inverse",
    tagline: "Add, multiply, transpose and invert matrices.",
    description:
      "Paste two matrices with one row per line and pick an operation. The result shows the matrix or the determinant, with size limits to keep the tab fast.",
    category: "calculator",
    keywords: [
      "matrix calculator",
      "matrix multiply",
      "determinant",
      "inverse matrix",
      "transpose matrix",
    ],
    faq: [
      {
        q: "How do I write a matrix?",
        a: "One row per line, with values by space or comma, for example 1 2 on the first line and 3 4 on the next.",
      },
      {
        q: "What size is allowed?",
        a: "Up to 8 by 8 per matrix, which keeps the sums fast in the browser.",
      },
      {
        q: "Why is my inverse missing?",
        a: "A square matrix with a zero determinant has no inverse. The tool reports that instead.",
      },
    ],
  },
  {
    slug: "timezone-converter",
    name: "Time Zone Planner",
    seoTitle: "Time Zone Converter – Plan a Meeting Across Zones",
    tagline: "Find a time that works in several zones.",
    description:
      "Pick a date and time in one zone and see it in every zone you add. Each row marks work hours so you can find a slot that suits the group.",
    category: "calculator",
    keywords: [
      "time zone converter",
      "meeting planner",
      "world clock",
      "time difference",
      "utc converter",
    ],
    faq: [
      {
        q: "Which zones are available?",
        a: "The zones your browser reports, which covers the IANA list.",
      },
      {
        q: "What counts as work hours?",
        a: "9:00 to 18:00 in that zone. It is a simple guide, not a rule.",
      },
      {
        q: "Does it handle daylight saving?",
        a: "Yes. Each zone is converted with its own rules for that date.",
      },
    ],
  },
  {
    slug: "gpa-calc",
    name: "GPA Calculator",
    seoTitle: "GPA Calculator – Weighted Grade Point Average",
    tagline: "Work out your GPA and the grades you still need.",
    description:
      "Add each course with its grade and credits to get a credit-weighted GPA on a 4.0 or 4.3 scale. Set a target and the credits left to see the average grade the target needs.",
    category: "calculator",
    keywords: [
      "gpa calculator",
      "grade point average",
      "weighted gpa",
      "target gpa",
      "college gpa",
    ],
    faq: [
      {
        q: "How is the GPA weighted?",
        a: "Each grade point is multiplied by the course credits, then the total is divided by all credits. A four-credit course moves the GPA more than a two-credit course.",
      },
      {
        q: "What is the difference between the 4.0 and 4.3 scales?",
        a: "On the 4.3 scale an A+ is worth 4.3 instead of 4.0. Every other grade keeps the same value.",
      },
      {
        q: "Does the target row account for failed courses?",
        a: "Yes, if you add them with an F and their credits. A failed course adds credits and no points, so it lowers the GPA in the same way a school would count it.",
      },
    ],
  },
  {
    slug: "tip-calc",
    name: "Tip Calculator",
    seoTitle: "Tip Calculator – Tip and Bill Split",
    tagline: "Work out the tip and what each person pays.",
    description:
      "Enter the bill, pick a tip such as 10 or 15 percent, and split the total between people. Round each share up to see the small extra it adds.",
    category: "calculator",
    keywords: [
      "tip calculator",
      "bill splitter",
      "restaurant tip",
      "split the bill",
      "gratuity calculator",
    ],
    faq: [
      {
        q: "Should the tip go on the bill before or after tax?",
        a: "Bar the custom, tip on the amount before tax. Type the pre-tax bill to keep the tip at the rate you chose.",
      },
      {
        q: "Why does the collected total differ from the bill?",
        a: "Round each share up adds a few coins per person, so the sum passed round is a little higher than the bill plus tip. The page shows that extra.",
      },
      {
        q: "Which currency is shown?",
        a: "GBP, USD or EUR. Only the symbol changes. No exchange rate is applied.",
      },
    ],
  },
  {
    slug: "ohm-calc",
    name: "Ohm's Law Calculator",
    seoTitle: "Ohm's Law Calculator – Voltage, Current, Resistance, Power",
    tagline: "Type any two values and get the other two.",
    description:
      "Enter any two of voltage, current, resistance and power to solve the other two with Ohm's law and the power rules. A formula card shows each relation.",
    category: "calculator",
    keywords: [
      "ohms law calculator",
      "voltage current resistance",
      "power calculator",
      "v ir calculator",
      "electrical formula",
    ],
    faq: [
      {
        q: "Which pairs can I enter?",
        a: "Any two of the four values. Voltage and current, voltage and resistance, current and power and the other pairs all give a full answer.",
      },
      {
        q: "Which units does it use?",
        a: "SI units: volts, amps, ohms and watts. Change milliamps to amps or kilohms to ohms before you type the value.",
      },
      {
        q: "Why does it reject zero?",
        a: "Each formula divides by one of the values, so a zero gives no answer. A real circuit with zero resistance is a short circuit, and the current has no limit.",
      },
    ],
  },
  {
    slug: "resistor-codes",
    name: "Resistor Colour Codes",
    seoTitle: "Resistor Colour Code Calculator – 4 and 5 Band",
    tagline: "Read a resistor from its colours, or find the colours for a value.",
    description:
      "Pick the bands of a 4 or 5 band resistor to read its value and tolerance, or type a value to get the colours. The digit, multiplier and tolerance tables are on the page.",
    category: "calculator",
    also: ["nerd"],
    keywords: [
      "resistor colour code",
      "resistor color code",
      "4 band resistor",
      "5 band resistor",
      "resistor calculator",
    ],
    faq: [
      {
        q: "How do I read a 4 band resistor?",
        a: "The first two bands give two digits, the third is the multiplier and the fourth is the tolerance. Brown, black, red, gold reads 1 and 0 times 100, or 1 kΩ, at 5 percent.",
      },
      {
        q: "Where do I start reading?",
        a: "Start at the end away from the tolerance band. Gold and silver are tolerance colours, so the band nearest the edge on its own is usually the tolerance.",
      },
      {
        q: "Why does the value jump to the next colour?",
        a: "Real resistors come in standard values. The tool shows the nearest set of bands, and the value field tells you what those bands read.",
      },
    ],
  },
];
