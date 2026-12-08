const STORAGE_KEY = "feedbackReviews";
const CATEGORIES = ["Интерфейс", "Скорость работы", "Поддержка", "Функциональность"];
const ROLES = ["Клиент", "Сотрудник"];
const MIN_COMMENT_LEN = 5;
const MAX_COMMENT_LEN = 500;

let currentUser = {
  name: "",
  role: ""
};

let reviewsData = loadReviews();

// Проверка одного отзыва — смотрим, что все поля на месте и не битые (нужно при загрузке JSON и localStorage)
function isValidReviewItem(item) {
  if (!item || typeof item !== "object") {
    return false;
  }
  const hasId = typeof item.id === "number" || (typeof item.id === "string" && item.id.trim() !== "");
  const hasAuthor = typeof item.authorName === "string" && item.authorName.trim() !== "";
  const hasRole = ROLES.includes(item.userRole);
  const hasDate = typeof item.reviewDate === "string" && /^\d{4}-\d{2}-\d{2}$/.test(item.reviewDate);
  const hasCategory = CATEGORIES.includes(item.category);
  const ratingNum = Number(item.rating);
  const hasRating = Number.isInteger(ratingNum) && ratingNum >= 1 && ratingNum <= 5;
  const commentTrimmed = typeof item.comment === "string" ? item.comment.trim() : "";
  const hasComment = commentTrimmed.length >= MIN_COMMENT_LEN && commentTrimmed.length <= MAX_COMMENT_LEN;

  return hasId && hasAuthor && hasRole && hasDate && hasCategory && hasRating && hasComment;
}

// Приводим загруженный отзыв к нормальному виду без лишних пробелов (для админа)
function normalizeReviewItem(item, index) {
  return {
    id: typeof item.id === "number" ? item.id : Date.now() + index,
    authorName: String(item.authorName).trim(),
    userRole: item.userRole,
    reviewDate: item.reviewDate,
    category: item.category,
    rating: Number(item.rating),
    comment: String(item.comment).trim()
  };
}

// Достаём сохранённые отзывы из localStorage при открытии страницы (для гостя и админа)
function loadReviews() {
  const savedText = localStorage.getItem(STORAGE_KEY);
  if (!savedText) {
    return [];
  }
  try {
    const parsedData = JSON.parse(savedText);
    if (!Array.isArray(parsedData)) {
      return [];
    }
    return parsedData.filter(isValidReviewItem).map(normalizeReviewItem);
  } catch (error) {
    return [];
  }
}

// Записываем актуальный массив отзывов обратно в localStorage
function saveReviews(list) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(list));
}

// Экранируем спецсимволы в тексте, чтобы никто не сломал вёрстку тегами (для админа)
function escapeHtml(text) {
  return String(text)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

// Берём сегодняшнюю дату в формате ГГГГ-ММ-ДД (чтобы не давало выбрать будущее число)
function getTodayDateString() {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

// Считаем среднюю оценку по переданному списку (для статистики у админа)
function calcAverage(list) {
  if (!list.length) {
    return 0;
  }
  const sum = list.reduce((acc, item) => acc + Number(item.rating || 0), 0);
  return Number((sum / list.length).toFixed(1));
}

// Считаем средний балл и количество отзывов по каждой категории (для админа)
function calcCategoryAverages(list) {
  return CATEGORIES.map((categoryName) => {
    const matched = list.filter((item) => item.category === categoryName);
    return {
      category: categoryName,
      avg: calcAverage(matched),
      count: matched.length
    };
  });
}

// Фильтруем отзывы по роли, категории и плохим оценкам 1–2 (для админа)
function filterReviews(list, roleFilter, categoryFilter, onlyCritical) {
  return list.filter((item) => {
    const matchRole = roleFilter === "all" || item.userRole === roleFilter;
    const matchCategory = categoryFilter === "all" || item.category === categoryFilter;
    const matchCritical = !onlyCritical || Number(item.rating) <= 2;
    return matchRole && matchCategory && matchCritical;
  });
}

// Удаляем один отзыв по id, сохраняем и сразу пересчитываем цифры (для админа)
function deleteReviewById(reviewId) {
  reviewsData = reviewsData.filter((item) => String(item.id) !== String(reviewId));
  saveReviews(reviewsData);
  refreshAdminPanel();
}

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

const confirmClearModal = document.getElementById("confirmClearModal");
const closeConfirmButton = document.getElementById("closeConfirmButton");
const cancelClearButton = document.getElementById("cancelClearButton");
const confirmClearButton = document.getElementById("confirmClearButton");

const reviewDateInput = document.getElementById("reviewDateInput");
const categorySelect = document.getElementById("categorySelect");
const ratingInput = document.getElementById("ratingInput");
const commentInput = document.getElementById("commentInput");
const dateError = document.getElementById("dateError");
const ratingError = document.getElementById("ratingError");
const commentError = document.getElementById("commentError");
const saveMessage = document.getElementById("saveMessage");

const totalReviewsValue = document.getElementById("totalReviewsValue");
const avgRatingValue = document.getElementById("avgRatingValue");
const criticalCountValue = document.getElementById("criticalCountValue");
const categoryStatsList = document.getElementById("categoryStatsList");
const filterRoleSelect = document.getElementById("filterRoleSelect");
const filterCategorySelect = document.getElementById("filterCategorySelect");
const onlyCriticalCheck = document.getElementById("onlyCriticalCheck");
const reviewsContainer = document.getElementById("reviewsContainer");
const importJsonInput = document.getElementById("importJsonInput");
const adminNotice = document.getElementById("adminNotice");

const loginForm = document.getElementById("loginForm");
const userNameInput = document.getElementById("userNameInput");
const userRoleSelect = document.getElementById("userRoleSelect");
const loginError = document.getElementById("loginError");

const adminForm = document.getElementById("adminForm");
const adminLoginInput = document.getElementById("adminLoginInput");
const adminPassInput = document.getElementById("adminPassInput");
const adminError = document.getElementById("adminError");

// Чистим поля ввода и ошибки при выходе на главный экран (для гостя и админа)
function resetLoginFields() {
  userNameInput.value = "";
  loginError.textContent = "";
  adminLoginInput.value = "";
  adminPassInput.value = "";
  adminError.textContent = "";
}

// Ставим сегодняшнюю дату по умолчанию и запрещаем выбор даты в будущем (для гостя)
function setupDateLimits() {
  const todayStr = getTodayDateString();
  reviewDateInput.max = todayStr;
  reviewDateInput.value = todayStr;
}

// Обновляем общие счётчики, средний балл и таблицу по категориям (для админа)
function renderAdminStats() {
  totalReviewsValue.textContent = String(reviewsData.length);
  avgRatingValue.textContent = reviewsData.length ? calcAverage(reviewsData).toFixed(1) : "0.0";

  const criticalItems = reviewsData.filter((item) => Number(item.rating) <= 2);
  criticalCountValue.textContent = String(criticalItems.length);

  const catStats = calcCategoryAverages(reviewsData);
  categoryStatsList.innerHTML = catStats
    .map((stat) => {
      const avgText = stat.count ? `${stat.avg.toFixed(1)} (${stat.count})` : "—";
      return `<div class="category-row"><span>${escapeHtml(stat.category)}</span><strong>${avgText}</strong></div>`;
    })
    .join("");
}

// Отрисовываем карточки отзывов по выбранным фильтрам, новые сверху (для админа)
function renderFilteredReviews() {
  const filtered = filterReviews(
    reviewsData,
    filterRoleSelect.value,
    filterCategorySelect.value,
    onlyCriticalCheck.checked
  );

  if (!filtered.length) {
    reviewsContainer.innerHTML = `<p class="subtitle">Подходящих отзывов нет.</p>`;
    return;
  }

  reviewsContainer.innerHTML = filtered
    .slice()
    .reverse()
    .map((item) => {
      const isCritical = Number(item.rating) <= 2;
      return `
        <article class="review-item ${isCritical ? "critical-item" : ""}">
          <div class="review-top">
            <span><b>${escapeHtml(item.authorName)}</b> (${escapeHtml(item.userRole)}) • ${escapeHtml(item.category)} • ${escapeHtml(item.reviewDate)}</span>
            <div class="review-badges">
              <span class="rating-pill">Оценка: ${Number(item.rating)} / 5</span>
              <button type="button" class="btn-delete-item" data-id="${escapeHtml(item.id)}">Удалить</button>
            </div>
          </div>
          <p class="review-comment">${escapeHtml(item.comment)}</p>
        </article>
      `;
    })
    .join("");
}

// Полностью обновляем статистику и список отзывов в админке (для админа)
function refreshAdminPanel() {
  renderAdminStats();
  renderFilteredReviews();
}

// Закрываем модалку подтверждения очистки (для админа)
function closeConfirmModal() {
  confirmClearModal.classList.add("hidden");
}

// Переключаем экраны: главная ("login"), форма гостя ("user") или панель админа ("admin")
function showScreen(screenName) {
  loginScreen.classList.add("hidden");
  userScreen.classList.add("hidden");
  adminScreen.classList.add("hidden");
  menuList.classList.add("hidden");
  closeConfirmModal();

  if (screenName === "login") {
    resetLoginFields();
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
    ratingError.textContent = "";
    commentError.textContent = "";
    saveMessage.classList.add("hidden");
  } else if (screenName === "admin") {
    adminScreen.classList.remove("hidden");
    roleBadge.textContent = "Администратор";
    menuBox.classList.add("hidden");
    adminNotice.textContent = "";
    refreshAdminPanel();
  }
}

// Открываем/закрываем выпадающее меню по кнопке с тремя точками
menuButton.addEventListener("click", (event) => {
  event.stopPropagation();
  menuList.classList.toggle("hidden");
});

// Закрываем меню при клике в любое другое место страницы
document.addEventListener("click", () => {
  menuList.classList.add("hidden");
});

// Валидация входа гостя: проверяем, что имя не пустое и без лишних спецсимволов (для гостя)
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

// Валидация формы отзыва: дата не из будущего, оценка 1–5, длина комментария 5–500 символов (для гостя)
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
  } else if (commentText.length < MIN_COMMENT_LEN) {
    commentError.textContent = `Отзыв слишком короткий (минимум ${MIN_COMMENT_LEN} символов).`;
    isValid = false;
  } else if (commentText.length > MAX_COMMENT_LEN) {
    commentError.textContent = `Отзыв слишком длинный (максимум ${MAX_COMMENT_LEN} символов).`;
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

  reviewsData.push(newReview);
  saveReviews(reviewsData);

  ratingInput.value = "";
  commentInput.value = "";
  saveMessage.textContent = "Отзыв сохранён.";
  saveMessage.classList.remove("hidden");
});

// Открываем модалку входа для админа и очищаем старые поля
openAdminButton.addEventListener("click", () => {
  menuList.classList.add("hidden");
  adminLoginInput.value = "";
  adminPassInput.value = "";
  adminError.textContent = "";
  adminModal.classList.remove("hidden");
});

// Закрываем модалку входа для админа
closeAdminButton.addEventListener("click", () => {
  adminModal.classList.add("hidden");
});

// Валидация входа админа: сверяем логин и пароль (для админа)
adminForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const adminLogin = adminLoginInput.value.trim();
  const adminPass = adminPassInput.value.trim();

  if (adminLogin === "admin" && adminPass === "1234") {
    adminError.textContent = "";
    adminModal.classList.add("hidden");
    showScreen("admin");
  } else {
    adminError.textContent = "Неверный логин или пароль.";
  }
});

// Перерисовываем список при изменении фильтров (для админа)
filterRoleSelect.addEventListener("change", renderFilteredReviews);
filterCategorySelect.addEventListener("change", renderFilteredReviews);
onlyCriticalCheck.addEventListener("change", renderFilteredReviews);

// Ловим клик по кнопке "Удалить" у конкретной карточки отзыва (для админа)
reviewsContainer.addEventListener("click", (event) => {
  const deleteBtn = event.target.closest(".btn-delete-item");
  if (!deleteBtn) {
    return;
  }
  const reviewId = deleteBtn.dataset.id;
  deleteReviewById(reviewId);
});

// Скачиваем все отзывы в файл reviews.json (для админа)
document.getElementById("exportJsonButton").addEventListener("click", () => {
  adminNotice.textContent = "";
  const blob = new Blob([JSON.stringify(reviewsData, null, 2)], { type: "application/json" });
  const link = document.createElement("a");
  link.href = URL.createObjectURL(blob);
  link.download = "reviews.json";
  link.click();
  URL.revokeObjectURL(link.href);
});

// Валидация и загрузка JSON-файла: проверяем, что это массив с нормальными отзывами (для админа)
importJsonInput.addEventListener("change", (event) => {
  const file = event.target.files[0];
  if (!file) {
    return;
  }

  adminNotice.textContent = "";
  const reader = new FileReader();
  reader.onload = () => {
    try {
      const imported = JSON.parse(String(reader.result));
      if (!Array.isArray(imported)) {
        adminNotice.textContent = "Файл JSON должен содержать массив отзывов.";
        return;
      }
      const validItems = imported.filter(isValidReviewItem).map(normalizeReviewItem);
      if (!validItems.length && imported.length > 0) {
        adminNotice.textContent = "В файле нет корректных записей отзывов.";
        return;
      }
      reviewsData = validItems;
      saveReviews(reviewsData);
      refreshAdminPanel();
    } catch (error) {
      adminNotice.textContent = "Не удалось прочитать файл: некорректный JSON.";
    }
  };
  reader.readAsText(file);
  importJsonInput.value = "";
});

// Открываем окно подтверждения перед очисткой базы отзывов (для админа)
document.getElementById("clearDataButton").addEventListener("click", () => {
  adminNotice.textContent = "";
  if (!reviewsData.length) {
    adminNotice.textContent = "Список отзывов уже пуст.";
    return;
  }
  confirmClearModal.classList.remove("hidden");
});

// Закрываем окно подтверждения очистки
closeConfirmButton.addEventListener("click", closeConfirmModal);
cancelClearButton.addEventListener("click", closeConfirmModal);

// Очищаем все отзывы после нажатия "Да, удалить всё" (для админа)
confirmClearButton.addEventListener("click", () => {
  reviewsData = [];
  saveReviews(reviewsData);
  closeConfirmModal();
  refreshAdminPanel();
});

// Возврат на главный экран при выходе гостя или админа
document.getElementById("logoutUserButton").addEventListener("click", () => showScreen("login"));
document.getElementById("logoutAdminButton").addEventListener("click", () => showScreen("login"));