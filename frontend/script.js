const menu = document.querySelector(".menu");
const navigation = document.querySelector("#navigation");
const smallScreen = window.matchMedia("(max-width: 760px)");

function displayMenu(open) {
  menu.hidden = !smallScreen.matches;
  navigation.hidden = smallScreen.matches && !open;
  menu.setAttribute("aria-expanded", String(!navigation.hidden));
}
menu.addEventListener("click", () => displayMenu(navigation.hidden));
smallScreen.addEventListener("change", () => displayMenu(false));
document.addEventListener("keydown", event => {
  if (event.key === "Escape" && smallScreen.matches && !navigation.hidden) {
    displayMenu(false);
    menu.focus();
  }
});
displayMenu(false);
