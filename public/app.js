import { initializeApp } from "https://www.gstatic.com/firebasejs/12.2.1/firebase-app.js";
import {
  addDoc,
  collection,
  doc,
  getDocs,
  getFirestore,
  orderBy,
  query,
  serverTimestamp,
  updateDoc
} from "https://www.gstatic.com/firebasejs/12.2.1/firebase-firestore.js";

const statusNode = document.getElementById("status");
const giftsNode = document.getElementById("gifts");
const viewButtons = document.querySelectorAll("[data-view]");

function setView(view) {
  const nextView = view === "grid" ? "grid" : "list";

  giftsNode.classList.toggle("view-grid", nextView === "grid");
  giftsNode.classList.toggle("view-list", nextView === "list");

  viewButtons.forEach((button) => {
    const isActive = button.dataset.view === nextView;
    button.classList.toggle("is-active", isActive);
    button.setAttribute("aria-pressed", String(isActive));
  });
}

viewButtons.forEach((button) => {
  button.addEventListener("click", () => setView(button.dataset.view));
});

function setStatus(message) {
  statusNode.textContent = message;
}

function requireFirebaseConfig() {
  const config = window.WISHI_FIREBASE_CONFIG;

  if (!config) {
    throw new Error(
      "Firebase config is missing. Fill public/firebase-config.js with your web app config from Firebase console."
    );
  }

  if (Object.values(config).some((value) => String(value).startsWith("PASTE_YOUR_"))) {
    throw new Error(
      "Firebase config is incomplete. Replace placeholders in public/firebase-config.js."
    );
  }

  return config;
}

const app = initializeApp(requireFirebaseConfig());
const db = getFirestore(app);
const giftsRef = collection(db, "gifts");
const defaultGifts = [
  {
    order: 1,
    name: "Гавайская летняя рубашка с коротким рукавом",
    description: "Несмотря на конец лета, летнего настроения хочется круглый год",
    price: "800 ₽",
    link: "https://www.wildberries.ru/catalog/226696254/detail.aspx",
    image: ""
  },
  {
    order: 2,
    name: "Набор бокалов 2 шт",
    description: "Пополняем сервиз дома, чтобы чувствовать себя героями фильма",
    price: "1800 ₽",
    link: "https://www.wildberries.ru/catalog/552103066/detail.aspx?size=759311612",
    image: ""
  },
  {
    order: 3,
    name: "Брюки",
    description: "Веселые классные потрясные штаны, они супер!!",
    price: "4000 ₽",
    link: "https://ozon.ru/t/d7k0zQ4",
    image: ""
  },
  {
    order: 4,
    name: "Cult of the Lamb пин",
    description: "Cult of the Lamb - одна из моих любимых игр, а это мерч по ней)",
    price: "3500 ₽",
    link: "https://ozon.ru/t/DuT9VIg",
    image: ""
  },
  {
    order: 5,
    name: "Cult of the Lamb фигурка",
    description: "Cult of the Lamb - одна из моих любимых игр, а это мерч по ней)",
    price: "4900 ₽",
    link: "https://ozon.ru/t/OLadgCM",
    image: ""
  },
  {
    order: 6,
    name: "Cult of the Lamb плюша",
    description: "Cult of the Lamb - одна из моих любимых игр, а это мерч по ней)",
    price: "4800 ₽",
    link: "https://ozon.ru/t/91Px3nl",
    image: ""
  },
  {
    order: 7,
    name: "Night in the Woods",
    description: "Классная компьютерная игра для спокойных вечеров, давно на неё заглядываюсь",
    price: "700 ₽",
    link: "https://store.steampowered.com/app/481510/Night_in_the_Woods/",
    image: ""
  },
  {
    order: 8,
    name: "Another Crab's Treasure",
    description: "Классная компьютерная игра от любимой компании, давно на неё заглядываюсь",
    price: "1100 ₽",
    link: "https://store.steampowered.com/app/1887840/Another_Crabs_Treasure/",
    image: ""
  }
];

function normalizeGift(snapshot) {
  const data = snapshot.data();

  return {
    id: snapshot.id,
    name: data.name || "Без названия",
    description: data.description || "",
    price: data.price || "",
    link: data.link || "#",
    image: data.image || "",
    reservable: data.reservable !== false,
    reserved: Boolean(data.reserved),
    reservedBy: data.reserved_by || ""
  };
}

function renderEmptyState() {
  giftsNode.innerHTML = `
    <div class="empty">
      <p>Пока подарков нет.</p>
      <p>Коллекция <strong>gifts</strong> заполнится автоматически при первом открытии.</p>
    </div>
  `;
}

function renderGift(gift) {
  const card = document.createElement("div");
  card.className = "card";
  const reservationMarkup = gift.reservable
    ? gift.reserved
      ? `<p class="reserved">Забронировано${gift.reservedBy ? `: ${gift.reservedBy}` : ""}</p>`
      : `<input placeholder="Твоё имя" id="name-${gift.id}">`
    : `<p class="reserved">Без бронирования</p>`;
  const actionButtonMarkup = gift.reservable
    ? `<button class="gift-action">${gift.reserved ? "Снять бронь" : "Забронировать"}</button>`
    : "";

  card.innerHTML = `
    <div class="card-media">
      ${
        gift.image
          ? `<img src="${gift.image}" alt="${gift.name}">`
          : `<div class="card-image-placeholder">Картинка скоро появится</div>`
      }
    </div>
    <div class="card-content">
      <h3>${gift.name}</h3>
      <p>${gift.description}</p>
      ${gift.price ? `<p class="price">${gift.price}</p>` : ""}
      ${reservationMarkup}
      <div class="buttons">
        <a class="button-link" href="${gift.link}" target="_blank" rel="noreferrer">Ссылка</a>
        ${actionButtonMarkup}
      </div>
    </div>
  `;

  const button = card.querySelector(".gift-action");
  if (!button) {
    return card;
  }

  button.addEventListener("click", async () => {
    button.disabled = true;

    try {
      if (gift.reserved) {
        await updateDoc(doc(db, "gifts", gift.id), {
          reserved: false,
          reserved_by: "",
          updated_at: serverTimestamp()
        });
      } else {
        const nameInput = document.getElementById(`name-${gift.id}`);
        const name = (nameInput?.value || "").trim() || "Аноним";

        await updateDoc(doc(db, "gifts", gift.id), {
          reserved: true,
          reserved_by: name,
          updated_at: serverTimestamp()
        });
      }

      await loadGifts();
    } catch (error) {
      console.error(error);
      setStatus("Не получилось сохранить изменения. Проверь Firestore rules и конфиг Firebase.");
      button.disabled = false;
    }
  });

  return card;
}

async function seedIfEmpty() {
  const snapshot = await getDocs(query(giftsRef, orderBy("order")));
  if (!snapshot.empty) {
    return;
  }

  for (const gift of defaultGifts) {
    await addDoc(giftsRef, {
      ...gift,
      reserved: false,
      reserved_by: "",
      created_at: serverTimestamp(),
      updated_at: serverTimestamp()
    });
  }
}

async function loadGifts() {
  setStatus("Загружаю подарки...");

  try {
    await seedIfEmpty();
    const snapshot = await getDocs(query(giftsRef, orderBy("order")));
    const gifts = snapshot.docs.map(normalizeGift);

    giftsNode.innerHTML = "";

    if (gifts.length === 0) {
      renderEmptyState();
    } else {
      gifts.forEach((gift) => {
        giftsNode.appendChild(renderGift(gift));
      });
    }

    setStatus("");
  } catch (error) {
    console.error(error);
    giftsNode.innerHTML = "";
    renderEmptyState();
    setStatus("Не удалось подключиться к Firestore. Проверь public/firebase-config.js и Firestore rules.");
  }
}

loadGifts();
