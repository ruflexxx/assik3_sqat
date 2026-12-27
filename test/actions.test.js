// Task 2 - Actions class (mouse and keyboard)
// site: https://the-internet.herokuapp.com/

const { By, Key, until } = require('selenium-webdriver');
const assert = require('assert');
const { createDriver, saveScreenshot } = require('./helper');

const site = 'https://the-internet.herokuapp.com';

describe('Task 2 - Actions class', function () {
  this.timeout(60000);
  let driver;

  before(async function () {
    driver = await createDriver();
  });

  after(async function () {
    if (driver) await driver.quit();
  });

  it('hover: shows user name under the picture', async function () {
    await driver.get(site + '/hovers');
    let picture = await driver.findElement(By.css('.figure img'));
    let caption = await driver.findElement(By.css('.figure .figcaption'));
    assert.strictEqual(await caption.isDisplayed(), false);

    await driver.actions().move({ origin: picture }).perform();
    await driver.wait(until.elementIsVisible(caption), 5000);
    assert.ok((await caption.getText()).includes('name: user1'));
    await saveScreenshot(driver, '4_hover');
  });

  it('drag and drop: A and B change places', async function () {
    await driver.get(site + '/drag_and_drop');
    let a = await driver.findElement(By.id('column-a'));
    let b = await driver.findElement(By.id('column-b'));
    assert.strictEqual(await a.getText(), 'A');

    await driver.actions().dragAndDrop(a, b).perform();
    await driver.wait(until.elementTextIs(a, 'B'), 5000);
    assert.strictEqual(await b.getText(), 'A');
    await saveScreenshot(driver, '5_drag_and_drop');
  });

  it('right click: opens an alert', async function () {
    await driver.get(site + '/context_menu');
    let box = await driver.findElement(By.id('hot-spot'));
    await driver.actions().contextClick(box).perform();

    let alert = await driver.wait(until.alertIsPresent(), 5000);
    assert.strictEqual(await alert.getText(), 'You selected a context menu');
    await alert.accept();
  });

  it('keyboard and double click: types with SHIFT, then replaces the word', async function () {
    await driver.get(site + '/key_presses');
    let input = await driver.findElement(By.id('target'));

    // hold SHIFT while typing, so letters are big
    await driver.actions()
      .click(input)
      .keyDown(Key.SHIFT).sendKeys('radmir').keyUp(Key.SHIFT)
      .perform();
    assert.strictEqual(await input.getAttribute('value'), 'RADMIR');

    // double click selects the word, new text replaces it.
    // the word is at the left side of the input, so I move there from the center
    let size = await input.getRect();
    await driver.actions()
      .move({ origin: input, x: Math.round(-size.width / 2) + 25, y: 0 })
      .doubleClick()
      .sendKeys('selenium')
      .perform();
    assert.strictEqual(await input.getAttribute('value'), 'selenium');
    await saveScreenshot(driver, '6_keyboard');
  });
});
