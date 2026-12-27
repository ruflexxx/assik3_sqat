const { Builder } = require('selenium-webdriver');
const chrome = require('selenium-webdriver/chrome');
const fs = require('fs');

// opens Chrome. HEADLESS=1 npm test - runs without a browser window
async function createDriver() {
  let options = new chrome.Options();
  options.addArguments('--window-size=1280,800');
  if (process.env.HEADLESS) options.addArguments('--headless=new');
  return new Builder().forBrowser('chrome').setChromeOptions(options).build();
}

// saves a screenshot into the screenshots folder (I use them in the report)
async function saveScreenshot(driver, name) {
  fs.mkdirSync('screenshots', { recursive: true });
  let image = await driver.takeScreenshot();
  fs.writeFileSync('screenshots/' + name + '.png', image, 'base64');
}

module.exports = { createDriver, saveScreenshot };
