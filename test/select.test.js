// Task 3 - Select class (dropdowns)
// sites: https://the-internet.herokuapp.com/dropdown
//        https://www.selenium.dev/selenium/web/selectPage.html (multiple select)

const { By, Select } = require('selenium-webdriver');
const assert = require('assert');
const { createDriver, saveScreenshot } = require('./helper');

// Select reads the "multiple" attribute in the background, so isMultiple()
// can return undefined at first. I wait until the value is ready
async function createSelect(driver, locator) {
  let select = new Select(await driver.findElement(locator));
  await driver.wait(async () => (await select.isMultiple()) !== undefined, 5000);
  return select;
}

// returns texts of all selected options
async function selectedTexts(select) {
  let texts = [];
  for (let option of await select.getAllSelectedOptions()) {
    texts.push(await option.getText());
  }
  return texts;
}

describe('Task 3 - Select class', function () {
  this.timeout(60000);
  let driver;

  before(async function () {
    driver = await createDriver();
  });

  after(async function () {
    if (driver) await driver.quit();
  });

  it('dropdown: select by text, by value and by index', async function () {
    await driver.get('https://the-internet.herokuapp.com/dropdown');
    let select = await createSelect(driver, By.id('dropdown'));
    assert.strictEqual(await select.isMultiple(), false);
    assert.strictEqual((await select.getOptions()).length, 3);

    await select.selectByVisibleText('Option 1');
    assert.strictEqual(await (await select.getFirstSelectedOption()).getText(), 'Option 1');

    await select.selectByValue('2');
    assert.strictEqual(await (await select.getFirstSelectedOption()).getText(), 'Option 2');
    await saveScreenshot(driver, '7_dropdown');

    await select.selectByIndex(1); // index 0 is "Please select an option"
    assert.strictEqual(await (await select.getFirstSelectedOption()).getText(), 'Option 1');
  });

  it('multiple select: select and deselect options', async function () {
    await driver.get('https://www.selenium.dev/selenium/web/selectPage.html');
    let select = await createSelect(driver, By.id('selectWithMultipleLongList'));
    assert.strictEqual(await select.isMultiple(), true);

    await select.selectByVisibleText('one');
    await select.selectByVisibleText('three');
    await select.selectByIndex(4); // five
    assert.deepStrictEqual(await selectedTexts(select), ['one', 'three', 'five']);
    await saveScreenshot(driver, '8_multiple_select');

    await select.deselectByVisibleText('three');
    assert.deepStrictEqual(await selectedTexts(select), ['one', 'five']);

    await select.deselectAll();
    assert.deepStrictEqual(await selectedTexts(select), []);
  });

  it('disabled option can not be selected', async function () {
    await driver.get('https://www.selenium.dev/selenium/web/selectPage.html');
    let select = await createSelect(driver, By.id('visibility'));
    await assert.rejects(select.selectByValue('disabled'));
    assert.strictEqual(await (await select.getFirstSelectedOption()).getText(), 'Regular');
  });
});
