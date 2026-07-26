const xlsx = require('xlsx');
const path = require('path');

// --- Configuration ---
const filePath = path.join(__dirname, 'YOUR_EXCEL_FILE.xlsx'); 
const dateColumnName = 'End Date'; 

// --- Logic ---
try {
  console.log(`Reading file: ${filePath}`);
  
  const workbook = xlsx.readFile(filePath, { cellDates: true });
  const sheetName = workbook.SheetNames[0]; // Read the first sheet
  const sheet = workbook.Sheets[sheetName];
  
  const data = xlsx.utils.sheet_to_json(sheet);
  console.log(`Total rows found: ${data.length}`);
  
  // Calculate the target date (12 months from today)
  const today = new Date();
  const targetDate = new Date(today);
  targetDate.setMonth(today.getMonth() + 12); // 12 months from today
  
  console.log(`Filtering for dates before: ${targetDate.toDateString()}`);
  
  // Filter the data
  let filteredData = data.filter(row => {
    const endDateVal = row[dateColumnName];
    
    if (!endDateVal) return false;
    
    let endDate;
    if (endDateVal instanceof Date) {
        endDate = endDateVal;
    } else {
        endDate = new Date(endDateVal);
    }
    
    if (isNaN(endDate.getTime())) return false; 
    
    // Strip time for accurate day-level comparison
    const todayStart = new Date(today);
    todayStart.setHours(0, 0, 0, 0);
    
    // Condition: Check if the end date is within the next 12 months
    // (Meaning the date is in the future, but no more than 12 months from today)
    return endDate >= todayStart && endDate <= targetDate; 
  });
  
  // Sort the filtered data chronologically by End Date
  filteredData.sort((a, b) => {
      let dateA = a[dateColumnName] instanceof Date ? a[dateColumnName] : new Date(a[dateColumnName]);
      let dateB = b[dateColumnName] instanceof Date ? b[dateColumnName] : new Date(b[dateColumnName]);
      return dateA - dateB;
  });
  
  console.log(`Rows matching condition: ${filteredData.length}`);
  
  if (filteredData.length > 0) {
      const newSheet = xlsx.utils.json_to_sheet(filteredData);
      const newSheetName = 'Expires_Within_12_Months';
      
      if (workbook.SheetNames.includes(newSheetName)) {
          workbook.SheetNames = workbook.SheetNames.filter(name => name !== newSheetName);
          delete workbook.Sheets[newSheetName];
      }
      
      xlsx.utils.book_append_sheet(workbook, newSheet, newSheetName);
      xlsx.writeFile(workbook, filePath);
      console.log(`Successfully added the new sheet '${newSheetName}' (sorted by date) and saved the file!`);
  } else {
      console.log('No data found matching the condition.');
  }

} catch (error) {
  console.error("Error processing excel:", error.message);
}
