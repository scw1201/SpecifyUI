const selector = (id) => `[data-spec="${id}"]`;

export async function checkInteraction(page, fixture) {
  const holder = page.locator(selector(fixture.probe)).first();
  if (!await holder.count()) return false;
  const at = id => page.locator(selector(id));
  const timeout = 2400;
  const sampleText = "External edit interaction probe";
  switch (fixture.action) {
    case "redux-todo": {
      await holder.getByRole("textbox").fill(sampleText,{timeout});
      await at("todos-submit").click({timeout});
      const entry = at("todos-list").getByText(sampleText,{exact:true});
      await entry.click({timeout});
      await at("todos-filters").getByRole("button",{name:"Completed",exact:true}).click({timeout});
      return await entry.count()===1 && await at("todos-list").getByRole("listitem").count()===1;
    }
    case "redux-cart": {
      const add = holder.getByRole("button",{name:"Add to cart",exact:false}).first();
      await add.waitFor({timeout});
      const total = at("shop-total"), previous = await total.innerText();
      const checkout = at("shop-checkout");
      if (!await checkout.isDisabled()) return false;
      await add.click({timeout});
      if (await total.innerText()===previous || await checkout.isDisabled()) return false;
      await checkout.click({timeout});
      await at("shop-cart-items").getByText("Please add some products to cart.").waitFor({timeout});
      return await total.innerText()===previous && await checkout.isDisabled();
    }
    case "mui-checkout": {
      const content = at("checkout-content");
      const address = content.getByRole("textbox",{name:"First name",exact:false}).first();
      await address.waitFor({timeout});
      await holder.getByRole("button",{name:"Next",exact:true}).click({timeout});
      await content.getByText("Bank account",{exact:true}).waitFor({timeout});
      await holder.getByRole("button",{name:"Previous",exact:true}).click({timeout});
      return await address.isVisible();
    }
    case "mui-dashboard": {
      const chooser = holder.getByRole("combobox");
      await chooser.click({timeout});
      await page.getByRole("option",{name:"Sitemark-app",exact:false}).click({timeout});
      return (await chooser.innerText()).includes("Sitemark-app");
    }
    case "chat-reset": {
      const placeholder = await holder.getAttribute("placeholder");
      await holder.fill(sampleText, {timeout});
      await at("contacts-panel").getByRole("button").nth(1).click({timeout});
      return await holder.inputValue() === "" &&
        await holder.getAttribute("placeholder") !== placeholder &&
        (await at("send-action").innerText()).includes("alice@mail.com");
    }
    case "inbox-select": {
      await holder.getByRole("checkbox").first().check({timeout});
      return (await at("selected-status").innerText()).includes("1 letters");
    }
    case "dual-toggle": {
      const own = holder.getByRole("checkbox").first();
      const other = at("your-art").getByRole("checkbox").first();
      const original = await other.isChecked();
      await own.setChecked(!await own.isChecked(), {timeout});
      return (await other.isChecked()) === original;
    }
    case "accordion-switch": {
      await holder.getByRole("button", {name:"Show"}).click({timeout});
      return await at("name-panel-body").isVisible() && !await at("about-panel-body").isVisible();
    }
    case "add-entry": {
      await holder.fill(sampleText, {timeout});
      await at("add-task").click({timeout});
      const entry = at("task-list").getByRole("listitem").filter({hasText:sampleText});
      await entry.waitFor({timeout});
      await entry.getByRole("button", {name:"Delete"}).click({timeout});
      return !await entry.count();
    }
    case "quiz-submit": {
      const submit = at("quiz-submit");
      if (!await submit.isDisabled()) return false;
      await holder.fill("Lima", {timeout});
      await submit.click({timeout});
      await page.getByText("That's right!", {exact:true}).waitFor({timeout:4000});
      return true;
    }
    case "contact-save": {
      const field = holder.getByRole("textbox");
      const email = at("email-field").getByRole("textbox");
      const original = await field.inputValue();
      const originalEmail = await email.inputValue();
      await field.fill(sampleText, {timeout});
      await email.fill("probe@example.com", {timeout});
      await at("reset-contact").click({timeout});
      if (await field.inputValue() !== original || await email.inputValue() !== originalEmail) return false;
      await field.fill(sampleText, {timeout});
      await at("save-contact").click({timeout});
      return await at("contact-list").getByRole("button", {name:sampleText}).count() === 1;
    }
  }
  if (["text", "search"].includes(fixture.action)) {
    const field = await holder.evaluate((node) => node.matches("input:not([type=hidden]), textarea"))
      ? holder : holder.locator("input:not([type=hidden]), textarea").first();
    if (!await field.count()) return false;
    const sample = "zz-no-match-zz";
    await field.fill(sample, {timeout: 1800});
    if (await field.inputValue() !== sample) return false;
    if (fixture.action === "text") return true;
    const rows = page.locator(`${selector(fixture.tables[0])} tbody tr:has(td:not([colspan]))`);
    if (await rows.count()) await field.press("Enter", {timeout: 1500});
    if (await rows.count()) return false;
    await field.fill("", {timeout: 1800});
    if (!await rows.count()) await field.press("Enter", {timeout: 1500});
    if (await rows.count() < 4) return false;
    const stock = at("stock-choice").getByRole("checkbox");
    if (!await stock.count()) return true;
    const unfiltered = await rows.count();
    await stock.check({timeout});
    return await rows.count() > 0 && await rows.count() < unfiltered;
  }
  if (fixture.action === "toggle") {
    const control = await holder.evaluate((node) => node.matches('[role=switch],input[type=checkbox]'))
      ? holder : holder.locator('[role=switch],input[type=checkbox]').first();
    if (!await control.count()) return false;
    const state = (element) => element.getAttribute("aria-checked") ?? element.checked;
    const before = await control.evaluate(state);
    await control.click({timeout: 1800});
    return (await control.evaluate(state)) !== before;
  }
  if (fixture.action === "tabs") {
    const tabs = holder.getByRole("tab");
    if (await tabs.count() < 2) return false;
    const button = tabs.nth(1);
    if ((await button.getAttribute("aria-selected")) === "true") return false;
    await button.click({timeout: 1800});
    return (await button.getAttribute("aria-selected")) === "true";
  }
  const before = () => page.evaluate(() => [document.body.innerText, scrollY, location.hash,
    [...document.querySelectorAll("[aria-expanded]")].map(node => node.getAttribute("aria-expanded"))]);
  const choices = await holder.evaluate((node) => node.matches("button,a,summary,[role=button]"))
    ? [holder] : await holder.locator("button:visible,a:visible,summary:visible,[role=button]:visible").all();
  for (const action of choices.slice(0, 4)) {
    if (!await action.isEnabled()) continue;
    await action.scrollIntoViewIfNeeded({timeout: 1800});
    const previous = JSON.stringify(await before());
    await action.click({timeout: 1800});
    if (JSON.stringify(await before()) !== previous) return true;
  }
  return false;
}

