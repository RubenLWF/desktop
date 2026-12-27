/* Any copyright is dedicated to the Public Domain.
   https://creativecommons.org/publicdomain/zero/1.0/ */

"use strict";

const PAGE = "data:text/html,<a href='https://example.com/'>link</a>";

async function openLinkMenu(browser) {
  const menu = document.getElementById("contentAreaContextMenu");
  const shown = BrowserTestUtils.waitForEvent(menu, "popupshown");
  await BrowserTestUtils.synthesizeMouseAtCenter(
    "a",
    { type: "contextmenu", button: 2 },
    browser
  );
  await shown;
  const item = document.getElementById("context-openlinkincontainertab");
  await document.l10n.translateElements([item]);
  return { menu, item };
}

add_task(async function test_open_link_label_without_a_container_name() {
  const { userContextId } = ContextualIdentityService.create(
    "Research",
    "briefcase",
    "blue"
  );
  const tab = BrowserTestUtils.addTab(gBrowser, PAGE, { userContextId });
  await BrowserTestUtils.browserLoaded(tab.linkedBrowser);
  await BrowserTestUtils.switchTab(gBrowser, tab);

  let { menu, item } = await openLinkMenu(tab.linkedBrowser);
  is(
    item.label,
    "Open Link in New Research Tab",
    "The label names the tab's container"
  );
  let hidden = BrowserTestUtils.waitForEvent(menu, "popuphidden");
  menu.hidePopup();
  await hidden;

  ContextualIdentityService.remove(userContextId);

  ({ menu, item } = await openLinkMenu(tab.linkedBrowser));
  ok(!item.hidden, "The container item is still the one shown");
  is(
    item.label,
    "Open Link in New Tab",
    "The label has no gap where the container name would be"
  );

  const opened = BrowserTestUtils.waitForEvent(
    gBrowser.tabContainer,
    "TabOpen"
  );
  hidden = BrowserTestUtils.waitForEvent(menu, "popuphidden");
  menu.activateItem(item);
  const { target: linkTab } = await opened;
  await hidden;
  is(
    linkTab.userContextId,
    userContextId,
    "The link still opens in the same container as its page"
  );

  BrowserTestUtils.removeTab(linkTab);
  BrowserTestUtils.removeTab(tab);
});
