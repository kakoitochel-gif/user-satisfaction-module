let currentUser = {
  name: "",
  role: ""
};

const loginScreen = document.getElementById("loginScreen");
const userScreen = document.getElementById("userScreen");
const adminScreen = document.getElementById("adminScreen");
const roleBadge = document.getElementById("roleBadge");
const welcomeText = document.getElementById("welcomeText");

const menuBox = document.getElementById("menuBox");
const menuButton = document.getElementById("menuButton");
const menuList = document.getElementById("menuList");
const openAdminButton = document.getElementById("openAdminButton");

const adminModal = document.getElementById("adminModal");
const closeAdminButton = document.getElementById("closeAdminButton");

function showScreen(screenName) {
  loginScreen.classList.add("hidden");
  userScreen.classList.add("hidden");
  adminScreen.classList.add("hidden");
  menuList.classList.add("hidden");

  if (screenName === "login") {
    loginScreen.classList.remove("hidden");
    roleBadge.textContent = "Гость";
    menuBox.classList.remove("hidden");
  } else if (screenName === "user") {
    userScreen.classList.remove("hidden");
    roleBadge.textContent = `${currentUser.role}: ${currentUser.name}`;
    menuBox.classList.add("hidden");
    welcomeText.textContent = `Вы вошли как ${currentUser.role.toLowerCase()} (${currentUser.name}).`;
  } else if (screenName === "admin") {
    adminScreen.classList.remove("hidden");
    roleBadge.textContent = "Администратор";
    menuBox.classList.add("hidden");
  }
}

menuButton.addEventListener("click", (event) => {
  event.stopPropagation();
  menuList.classList.toggle("hidden");
});

document.addEventListener("click", () => {
  menuList.classList.add("hidden");
});

const loginForm = document.getElementById("loginForm");
const userNameInput = document.getElementById("userNameInput");
const userRoleSelect = document.getElementById("userRoleSelect");
const loginError = document.getElementById("loginError");

loginForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const userName = userNameInput.value.trim();
  const validName = /^[a-zA-Zа-яА-ЯёЁ0-9 _]+$/.test(userName);

  if (userName === "") {
    loginError.textContent = "Введите ФИО или никнейм.";
    return;
  }

  if (!validName) {
    loginError.textContent = "Разрешены только буквы, цифры, пробел и знак _";
    return;
  }

  loginError.textContent = "";
  currentUser = {
    name: userName,
    role: userRoleSelect.value
  };
  showScreen("user");
});

openAdminButton.addEventListener("click", () => {
  menuList.classList.add("hidden");
  adminModal.classList.remove("hidden");
});

closeAdminButton.addEventListener("click", () => {
  adminModal.classList.add("hidden");
});

const adminForm = document.getElementById("adminForm");
const adminLoginInput = document.getElementById("adminLoginInput");
const adminPassInput = document.getElementById("adminPassInput");
const adminError = document.getElementById("adminError");

adminForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const adminLogin = adminLoginInput.value.trim();
  const adminPass = adminPassInput.value.trim();

  if (adminLogin === "admin" && adminPass === "1234") {
    adminError.textContent = "";
    adminModal.classList.add("hidden");
    showScreen("admin");
  } else {
    adminError.textContent = "Неверный логин или пароль (нужно admin / 1234).";
  }
});

document.getElementById("logoutUserButton").addEventListener("click", () => showScreen("login"));
document.getElementById("logoutAdminButton").addEventListener("click", () => showScreen("login"));