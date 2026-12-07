const STORAGE_KEY = "feedbackReviews";

let currentUser = {
  name: "",
  role: ""
};

let reviewsList = loadReviews();

function loadReviews() {
  const savedText = localStorage.getItem(STORAGE_KEY);
  if (!savedText) {
    return [];
  }
  try {
    const parsedData = JSON.parse(savedText);
    return Array.isArray(parsedData) ? parsedData : [];
  } catch (error) {
    return [];
  }
}

function saveReviews(list) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(list));
}

function getTodayDateString() {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

const loginScreen = document.getElementById("loginScreen");
const userScreen = document.getElementById("userScreen");
const adminScreen = document.getElementById("adminScreen");
const roleBadge = document.getElementById("roleBadge");
const welcomeText = document.getElementById("welcomeText");
const reviewsCountText = document.getElementById("reviewsCountText");

const menuBox = document.getElementById("menuBox");
const menuButton = document.getElementById("menuButton");
const menuList = document.getElementById("menuList");
const openAdminButton = document.getElementById("openAdminButton");

const adminModal = document.getElementById("adminModal");
const closeAdminButton = document.getElementById("closeAdminButton");

const reviewDateInput = document.getElementById("reviewDateInput");
const categorySelect = document.getElementById("categorySelect");
const ratingInput = document.getElementById("ratingInput");
const commentInput = document.getElementById("commentInput");
const dateError = document.getElementById("dateError");
const ratingError = document.getElementById("ratingError");
const commentError = document.getElementById("commentError");
const saveMessage = document.getElementById("saveMessage");

function setupDateLimits() {
  const todayStr = getTodayDateString();
  reviewDateInput.max = todayStr;
  reviewDateInput.value = todayStr;
}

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
    setupDateLimits();
    dateError.textContent = "";
    saveMessage.classList.add("hidden");
  } else if (screenName === "admin") {
    adminScreen.classList.remove("hidden");
    roleBadge.textContent = "Администратор";
    menuBox.classList.add("hidden");
    reviewsCountText.textContent = `Сохранено отзывов: ${reviewsList.length}.`;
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

const reviewForm = document.getElementById("reviewForm");

reviewForm.addEventListener("submit", (event) => {
  event.preventDefault();

  const todayStr = getTodayDateString();
  const reviewDate = reviewDateInput.value;
  const ratingText = ratingInput.value.trim();
  const ratingNumber = Number(ratingText);
  const commentText = commentInput.value.trim();

  let isValid = true;
  dateError.textContent = "";
  ratingError.textContent = "";
  commentError.textContent = "";
  saveMessage.classList.add("hidden");

  if (!reviewDate) {
    dateError.textContent = "Выберите дату отзыва.";
    isValid = false;
  } else if (reviewDate > todayStr) {
    dateError.textContent = "Дата отзыва не может быть больше сегодняшнего дня.";
    isValid = false;
  }

  if (ratingText === "" || !/^[1-5]$/.test(ratingText) || Number.isNaN(ratingNumber)) {
    ratingError.textContent = "Введите оценку от 1 до 5 (только цифру, без букв).";
    isValid = false;
  }

  if (commentText === "") {
    commentError.textContent = "Поле отзыва не должно быть пустым.";
    isValid = false;
  }

  if (!isValid) {
    return;
  }

  const newReview = {
    id: Date.now(),
    authorName: currentUser.name,
    userRole: currentUser.role,
    reviewDate: reviewDate,
    category: categorySelect.value,
    rating: ratingNumber,
    comment: commentText
  };

  reviewsList.push(newReview);
  saveReviews(reviewsList);

  ratingInput.value = "";
  commentInput.value = "";
  saveMessage.textContent = "Отзыв сохранён.";
  saveMessage.classList.remove("hidden");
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