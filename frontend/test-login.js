const puppeteer = require('puppeteer');

(async () => {
  const browser = await puppeteer.launch();
  const page = await browser.newPage();
  
  page.on('console', msg => console.log('PAGE LOG:', msg.text()));
  
  await page.goto('http://localhost:3000/login', { waitUntil: 'networkidle0' });
  
  await page.type('input[type="email"]', 'test@example.com');
  await page.type('input[type="password"]', 'wrongpassword');
  
  console.log('Clicking sign in');
  await page.click('button[type="submit"]');
  
  await new Promise(r => setTimeout(r, 2000));
  
  const content = await page.content();
  console.log('Error text present:', content.includes('Invalid email or password'));
  
  await browser.close();
})();
