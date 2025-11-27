import fs from "fs";

const dir = "./assets/Quran15";
const outFile = "./assets/quranPagesMap.js";

const files = fs
  .readdirSync(dir)
  .filter(f => f.endsWith(".jpg"))
  .sort();

let output = `// Auto-generated Quran pages map\nexport const quranPages = {\n`;

files.forEach((file, idx) => {
  const num = idx + 1;
  output += `  ${num}: require("./Quran15/${file}"),\n`;
});

output += `};\n`;

fs.writeFileSync(outFile, output);
console.log(`✅ Generated ${files.length} pages into ${outFile}`);
