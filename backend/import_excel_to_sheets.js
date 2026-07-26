const xlsx = require('xlsx');
const { google } = require('googleapis');

const SPREADSHEET_ID = '1sNZ2IKLyjPa9CZJCH-NU9kFYX-sJXiPFas-GQW7dIpc';
const CREDENTIALS_PATH = './credentials.json';
const EXCEL_PATH = 'C:\\Users\\jestr\\Downloads\\KOTTUPPILLIL PINEAPPLES WORK SHEET (1).xlsx';

// Helper to convert Excel date to YYYY-MM-DD
function excelDateToJSDate(serial) {
  if (!serial) return '';
  if (typeof serial !== 'number') return serial; // already string or unparseable
  // Excel dates are number of days since Jan 1 1900.
  // There is a bug in Excel where it treats 1900 as a leap year, so we subtract 1.
  const utc_days  = Math.floor(serial - 25569);
  const utc_value = utc_days * 86400;                                        
  const date_info = new Date(utc_value * 1000);
  
  const fractional_day = serial - Math.floor(serial) + 0.0000001;
  let total_seconds = Math.floor(86400 * fractional_day);
  const seconds = total_seconds % 60;
  total_seconds -= seconds;
  const hours = Math.floor(total_seconds / (60 * 60));
  const minutes = Math.floor(total_seconds / 60) % 60;
  
  const d = new Date(date_info.getFullYear(), date_info.getMonth(), date_info.getDate(), hours, minutes, seconds);
  
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

async function migrate() {
  try {
    // 1. Authenticate with Google
    console.log("Authenticating with Google Sheets...");
    const auth = new google.auth.GoogleAuth({
        keyFile: CREDENTIALS_PATH,
        scopes: ['https://www.googleapis.com/auth/spreadsheets'],
    });
    const client = await auth.getClient();
    const sheets = google.sheets({ version: 'v4', auth: client });
    console.log("Authenticated successfully.");

    // Create 'Landowners' sheet if it doesn't exist
    const spreadsheet = await sheets.spreadsheets.get({ spreadsheetId: SPREADSHEET_ID });
    const sheetExists = spreadsheet.data.sheets.some(s => s.properties.title === 'Landowners');
    if (!sheetExists) {
        console.log("Creating 'Landowners' tab...");
        await sheets.spreadsheets.batchUpdate({
            spreadsheetId: SPREADSHEET_ID,
            requestBody: {
                requests: [{
                    addSheet: {
                        properties: {
                            title: 'Landowners'
                        }
                    }
                }]
            }
        });
        
        // Add headers
        await sheets.spreadsheets.values.append({
          spreadsheetId: SPREADSHEET_ID,
          range: 'Landowners!A1:X1',
          valueInputOption: 'USER_ENTERED',
          requestBody: {
            values: [['ID', 'Agreement Number', 'Name', 'House Name', 'Place', 'Mobile Number', 'PAN Number', 'Survey Numbers', 'Starting Date', 'Ending Date', 'Total Rate', 'Amount Per Year', 'Security Amount', 'Rent 1 Amount', 'Rent 1 Date', 'Rent 1 Bank', 'Rent 2 Amount', 'Rent 2 Date', 'Rent 2 Bank', 'Rent 3 Amount', 'Rent 3 Date', 'Rent 3 Bank', 'Total Amount Paid', 'Status']]
          }
        });
    }

    // 2. Read Excel File
    console.log("Reading Excel file...");
    const workbook = xlsx.readFile(EXCEL_PATH);
    const sheetName = workbook.SheetNames[0];
    const sheet = workbook.Sheets[sheetName];
    const data = xlsx.utils.sheet_to_json(sheet, { header: 1 }); // read as 2D array
    
    // Find header row
    let headerRowIndex = 0;
    for (let i = 0; i < Math.min(5, data.length); i++) {
      if (data[i] && data[i].length > 2) {
        headerRowIndex = i;
        break;
      }
    }

    const rowsToProcess = data.slice(headerRowIndex + 1);
    console.log(`Found ${rowsToProcess.length} rows to migrate.`);

    const formattedRows = [];

    rowsToProcess.forEach((row, index) => {
      // Skip totally empty rows
      if (!row || row.length === 0 || !row[1]) return;

      const id = Date.now().toString() + index; // Ensure uniqueness
      const agreementNumber = row[0] || '';
      const name = row[1] || '';
      const houseName = row[2] || '';
      const place = row[3] || '';
      const startingDate = excelDateToJSDate(row[4]);
      const endingDate = excelDateToJSDate(row[5]);
      const totalRate = row[6] || '';
      const rent1Amount = row[7] || '';
      const rent1Date = excelDateToJSDate(row[8]);
      const rent1Bank = row[9] || '';
      const rent2Amount = row[10] || '';
      const rent2Date = excelDateToJSDate(row[11]);
      const rent2Bank = row[12] || '';
      const rent3Amount = row[13] || '';
      const rent3Date = excelDateToJSDate(row[14]);
      const rent3Bank = row[15] || '';
      const totalAmountPaid = row[16] || '';
      const mobileNumber = row[17] || '';

      // Determine Status
      let status = 'Not Paid';
      const rateNum = parseFloat(totalRate) || 0;
      const paidNum = parseFloat(totalAmountPaid) || 0;
      
      if (paidNum >= rateNum && rateNum > 0) {
        status = 'Paid';
      } else if (paidNum > 0) {
        status = 'Partial';
      }

      // Map to the 24 columns in Google Sheets
      // id, agreementNumber, name, houseName, place, mobileNumber, panNumber, surveyNumbers,
      // startingDate, endingDate, totalRate, amountPerYear, securityAmount,
      // rent1Amount, rent1Date, rent1Bank,
      // rent2Amount, rent2Date, rent2Bank,
      // rent3Amount, rent3Date, rent3Bank,
      // totalAmountPaid, status
      formattedRows.push([
        id, agreementNumber, name, houseName, place, mobileNumber, '', '',
        startingDate, endingDate, totalRate, '', '',
        rent1Amount, rent1Date, rent1Bank,
        rent2Amount, rent2Date, rent2Bank,
        rent3Amount, rent3Date, rent3Bank,
        totalAmountPaid, status
      ]);
    });

    console.log(`Formatted ${formattedRows.length} valid rows. Pushing to Google Sheets...`);

    // 3. Append to Google Sheets
    if (formattedRows.length > 0) {
      await sheets.spreadsheets.values.append({
        spreadsheetId: SPREADSHEET_ID,
        range: 'Landowners!A:X',
        valueInputOption: 'USER_ENTERED',
        requestBody: {
          values: formattedRows,
        },
      });
      console.log("Successfully migrated all records to Google Sheets!");
    } else {
      console.log("No valid rows found to migrate.");
    }
  } catch (error) {
    console.error("Migration failed:", error.message);
  }
}

migrate();
