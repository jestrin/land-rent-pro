const xlsx = require('xlsx');

const filePath = 'C:\\Users\\jestr\\Downloads\\KOTTUPPILLIL PINEAPPLES WORK SHEET (1).xlsx';

try {
  const workbook = xlsx.readFile(filePath);
  const sheetName = workbook.SheetNames[0]; // read first sheet
  const sheet = workbook.Sheets[sheetName];
  
  const data = xlsx.utils.sheet_to_json(sheet, { header: 1 });
  
  console.log("Sheet Name:", sheetName);
  console.log("Number of rows:", data.length);
  
  // Find the header row (assume it's within the first 5 rows)
  let headerRowIndex = 0;
  for (let i = 0; i < Math.min(5, data.length); i++) {
    if (data[i] && data[i].length > 2) {
      headerRowIndex = i;
      break;
    }
  }
  
  console.log("Headers:");
  console.log(data[headerRowIndex]);
  
  console.log("First data row:");
  console.log(data[headerRowIndex + 1]);
} catch (error) {
  console.error("Error reading excel:", error.message);
}
