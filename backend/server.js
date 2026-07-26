const express = require('express');
const cors = require('cors');
const { google } = require('googleapis');

const app = express();
const PORT = process.env.PORT || 5005;

app.use(cors());
app.use(express.json());

// ----------------------------------------------------
// Google Sheets Authentication Setup
// ----------------------------------------------------
// You'll need to add your credentials.json file in the backend folder
// and provide the SPREADSHEET_ID here.
const SPREADSHEET_ID = '1sNZ2IKLyjPa9CZJCH-NU9kFYX-sJXiPFas-GQW7dIpc'; // Replace with your actual spreadsheet ID
const CREDENTIALS_PATH = './credentials.json';

let sheets;

async function authenticate() {
    try {
        const auth = new google.auth.GoogleAuth({
            keyFile: CREDENTIALS_PATH,
            scopes: ['https://www.googleapis.com/auth/spreadsheets'],
        });
        const client = await auth.getClient();
        sheets = google.sheets({ version: 'v4', auth: client });
        console.log("Successfully connected to Google Sheets!");
    } catch (error) {
        console.error("Error authenticating with Google Sheets:", error.message);
        console.log("Make sure you have placed your credentials.json in the backend folder.");
    }
}

authenticate();

// ----------------------------------------------------
// Endpoints for Landowners
// ----------------------------------------------------

// Get all landowners
app.get('/api/landowners', async (req, res) => {
    try {
        if (!sheets) throw new Error("Google Sheets not initialized");
        const response = await sheets.spreadsheets.values.get({
            spreadsheetId: SPREADSHEET_ID,
            range: 'Landowners!A2:X', // A to X for 24 columns
        });
        const rows = response.data.values;
        if (!rows || rows.length === 0) {
            return res.json([]);
        }
        const landowners = rows.map(row => ({
            id: row[0] || '',
            agreementNumber: row[1] || '',
            name: row[2] || '',
            houseName: row[3] || '',
            place: row[4] || '',
            mobileNumber: row[5] || '',
            panNumber: row[6] || '',
            surveyNumbers: row[7] || '',
            startingDate: row[8] || '',
            endingDate: row[9] || '',
            totalRate: row[10] || '',
            amountPerYear: row[11] || '',
            securityAmount: row[12] || '',
            rent1Amount: row[13] || '',
            rent1Date: row[14] || '',
            rent1Bank: row[15] || '',
            rent2Amount: row[16] || '',
            rent2Date: row[17] || '',
            rent2Bank: row[18] || '',
            rent3Amount: row[19] || '',
            rent3Date: row[20] || '',
            rent3Bank: row[21] || '',
            totalAmountPaid: row[22] || '',
            status: row[23] || ''
        }));
        res.json(landowners);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Add a new landowner
app.post('/api/landowners', async (req, res) => {
    const {
        agreementNumber, name, houseName, place, mobileNumber, panNumber, surveyNumbers,
        startingDate, endingDate, totalRate, amountPerYear, securityAmount,
        rent1Amount, rent1Date, rent1Bank,
        rent2Amount, rent2Date, rent2Bank,
        rent3Amount, rent3Date, rent3Bank,
        totalAmountPaid, status
    } = req.body;

    const id = Date.now().toString(); // Simple ID generation
    const rowData = [
        id, agreementNumber, name, houseName, place, mobileNumber, panNumber, surveyNumbers,
        startingDate, endingDate, totalRate, amountPerYear, securityAmount,
        rent1Amount, rent1Date, rent1Bank,
        rent2Amount, rent2Date, rent2Bank,
        rent3Amount, rent3Date, rent3Bank,
        totalAmountPaid, status
    ];

    try {
        if (!sheets) throw new Error("Google Sheets not initialized");
        await sheets.spreadsheets.values.append({
            spreadsheetId: SPREADSHEET_ID,
            range: 'Landowners!A:X',
            valueInputOption: 'USER_ENTERED',
            requestBody: {
                values: [rowData],
            },
        });
        res.status(201).json({
            id, agreementNumber, name, houseName, place, mobileNumber, panNumber, surveyNumbers,
            startingDate, endingDate, totalRate, amountPerYear, securityAmount,
            rent1Amount, rent1Date, rent1Bank,
            rent2Amount, rent2Date, rent2Bank,
            rent3Amount, rent3Date, rent3Bank,
            totalAmountPaid, status
        });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// ----------------------------------------------------
// Endpoints for Rent Payments
// ----------------------------------------------------

// Get all rent payments
app.get('/api/rents', async (req, res) => {
    try {
        if (!sheets) throw new Error("Google Sheets not initialized");
        const response = await sheets.spreadsheets.values.get({
            spreadsheetId: SPREADSHEET_ID,
            range: 'Rents!A2:F', // A=ID, B=LandownerId, C=Amount, D=Period, E=Date, F=Status
        });
        const rows = response.data.values;
        if (!rows || rows.length === 0) {
            return res.json([]);
        }
        const rents = rows.map(row => ({
            id: row[0],
            landownerId: row[1],
            amount: row[2],
            period: row[3],
            date: row[4],
            status: row[5]
        }));
        res.json(rents);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Add a new rent payment
app.post('/api/rents', async (req, res) => {
    const { landownerId, amount, period, date, status } = req.body;
    const id = Date.now().toString();
    try {
        if (!sheets) throw new Error("Google Sheets not initialized");
        await sheets.spreadsheets.values.append({
            spreadsheetId: SPREADSHEET_ID,
            range: 'Rents!A:F',
            valueInputOption: 'USER_ENTERED',
            requestBody: {
                values: [[id, landownerId, amount, period, date, status]],
            },
        });
        res.status(201).json({ id, landownerId, amount, period, date, status });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

app.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
});
