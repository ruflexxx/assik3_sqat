// Task 1 - implicit, explicit and fluent wait
// site: https://the-internet.herokuapp.com/

const { By, until, error } = require('selenium-webdriver');
const assert = require('assert');
const { createDriver, saveScreenshot } = require('./helper');

const site = 'https://the-internet.herokuapp.com';

describe('Task 1 - Waits', function () {
  this.timeout(60000);
  let driver;

  before(async function () {
    driver = await createDriver();
  });

  after(async function () {
    if (driver) await driver.quit();
  });

  // implicit wait works for the whole driver, so I turn it off after every test
  // (it should not be mixed with explicit wait)
  afterEach(async function () {
    await driver.manage().setTimeouts({ implicit: 0 });
  });

  it('without a wait the element is not found', async function () {
    await driver.get(site + '/dynamic_loading/2');
    await driver.findElement(By.css('#start button')).click();
    // the text appears only after 5 seconds, so this must fail right away
    await assert.rejects(driver.findElement(By.css('#finish h4')), error.NoSuchElementError);
  });

  it('implicit wait: findElement waits for the new element', async function () {
    await driver.manage().setTimeouts({ implicit: 10000 });
    await driver.get(site + '/dynamic_loading/2');
    await driver.findElement(By.css('#start button')).click();

    let start = Date.now();
    let text = await driver.findElement(By.css('#finish h4')).getText();
    console.log('      waited ' + (Date.now() - start) + ' ms');
    assert.strictEqual(text, 'Hello World!');
    await saveScreenshot(driver, '1_implicit_wait');
  });

  it('explicit wait: hidden element becomes visible', async function () {
    await driver.get(site + '/dynamic_loading/1');
    // here the element is already in the page, but it is hidden
    let finish = await driver.findElement(By.id('finish'));
    assert.strictEqual(await finish.isDisplayed(), false);

    await driver.findElement(By.css('#start button')).click();
    await driver.wait(until.elementIsVisible(finish), 10000);
    assert.strictEqual(await finish.getText(), 'Hello World!');
  });

  it('explicit wait: disabled input becomes enabled', async function () {
    await driver.get(site + '/dynamic_controls');
    let input = await driver.findElement(By.css('#input-example input'));
    assert.strictEqual(await input.isEnabled(), false);

    await driver.findElement(By.css('#input-example button')).click();
    await driver.wait(until.elementIsEnabled(input), 10000);
    await input.sendKeys('Radmir');

    let message = await driver.wait(until.elementLocated(By.id('message')), 10000);
    assert.strictEqual(await message.getText(), "It's enabled!");
    await saveScreenshot(driver, '2_explicit_wait');
  });

  // JavaScript has no FluentWait class like Java. The same thing is driver.wait()
  // with 4 arguments: condition, timeout, error message, polling interval
  it('fluent wait: checks every 500 ms and ignores NoSuchElementError', async function () {
    await driver.get(site + '/dynamic_loading/2');
    await driver.findElement(By.css('#start button')).click();

    let polls = 0;
    let finish = await driver.wait(async function () {
      polls++;
      try {
        let el = await driver.findElement(By.css('#finish h4'));
        return (await el.isDisplayed()) ? el : null;
      } catch (e) {
        if (e instanceof error.NoSuchElementError) return null; // ignore and try again
        throw e;
      }
    }, 15000, 'Hello World text did not appear', 500);

    console.log('      number of checks: ' + polls);
    assert.strictEqual(await finish.getText(), 'Hello World!');
    assert.ok(polls > 1, 'it should check more than one time');
    await saveScreenshot(driver, '3_fluent_wait');
  });

  it('fluent wait: gives my error message when time is over', async function () {
    await driver.get(site + '/dynamic_loading/2');
    // I do not click Start, so the text never appears
    await assert.rejects(
      driver.wait(async function () {
        let found = await driver.findElements(By.css('#finish h4'));
        return found.length > 0;
      }, 2000, 'Hello World text did not appear', 500),
      function (e) {
        return e instanceof error.TimeoutError && e.message.includes('Hello World text did not appear');
      }
    );
  });
});
