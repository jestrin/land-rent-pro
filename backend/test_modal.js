const puppeteer = require('puppeteer');

(async () => {
  const browser = await puppeteer.launch({ headless: true });
  const page = await browser.newPage();
  
  // Intercept console messages to catch errors
  page.on('console', msg => console.log('BROWSER CONSOLE:', msg.text()));
  page.on('pageerror', err => console.log('BROWSER ERROR:', err.toString()));

  await page.goto('http://localhost:5174/', { waitUntil: 'networkidle0' });
  
  // Click Landowners tab
  console.log("Clicking Landowners tab...");
  await page.evaluate(() => {
    const tabs = Array.from(document.querySelectorAll('.nav-link'));
    const lt = tabs.find(t => t.innerText.includes('Landowners'));
    if(lt) lt.click();
  });
  
  // Wait for table to load
  await new Promise(r => setTimeout(r, 2000));
  
  // Click View Details button
  console.log("Clicking View Details button...");
  await page.evaluate(() => {
    const btns = Array.from(document.querySelectorAll('button'));
    const v = btns.find(b => b.innerText.includes('View Details'));
    if(v) v.click();
  });
  
  await new Promise(r => setTimeout(r, 1000));
  
  const html = await page.evaluate(() => {
    const el = document.querySelector('.modal-overlay');
    return el ? el.innerHTML : 'NONE';
  });
  console.log("HTML:", html.substring(0, 1000));
  
  await browser.close();
})();
