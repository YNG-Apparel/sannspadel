import { getSession, signOut, onAuthStateChange } from "./auth.js";
import {
  showToast,
  formatDate,
  formatTime,
  formatCurrency,
  safeText,
} from "./utils.js";
import {
  openModal,
  closeModal,
  setupModalClosers,
  switchView,
  restoreTheme,
  toggleTheme,
} from "./ui.js";
import {
  fetchPlayers,
  createPlayer,
  updatePlayer,
  deletePlayer,
} from "./players.js";
import {
  fetchSessions,
  createSession,
  updateSession,
  deleteSession,
} from "./sessions.js";
import {
  fetchBookings,
  createBooking,
  updateBooking,
  deleteBooking,
  fetchMonthlyRevenue,
} from "./bookings.js";

let sessions = [];
let players = [];
let bookings = [];

const state = {
  currentSession: null,
  currentPlayer: null,
  currentBooking: null,
};

async function init() {
  const session = await getSession();
  if (!session) {
    window.location.href = "login.html";
    return;
  }

  restoreTheme();
  setupModalClosers();
  bindNavigation();
  bindControls();
  await loadData();

  onAuthStateChange((event, userSession) => {
    if (!userSession && event === "SIGNED_OUT") {
      window.location.href = "login.html";
    }
  });
}

function bindNavigation() {
  document.querySelectorAll(".nav-link").forEach((button) => {
    button.addEventListener("click", () => {
      switchView(button.dataset.view);
    });
  });
}

function bindControls() {
  document
    .getElementById("signOutButton")
    .addEventListener("click", async () => {
      await signOut();
      showToast("Signed out.", "info");
      window.location.href = "login.html";
    });

  document
    .getElementById("toggleTheme")
    .addEventListener("click", () => toggleTheme());
  document
    .getElementById("toggleThemeSettings")
    .addEventListener("click", () => toggleTheme());

  document
    .getElementById("openSessionModal")
    .addEventListener("click", () => openSessionForm());
  document
    .getElementById("openSessionModalAlt")
    .addEventListener("click", () => openSessionForm());
  document
    .getElementById("openPlayerModal")
    .addEventListener("click", () => openPlayerForm());

  document
    .getElementById("dashboardSearch")
    .addEventListener("input", renderTodaySessions);
  document
    .getElementById("sessionsSearch")
    .addEventListener("input", renderSessionTable);
  document
    .getElementById("playersSearch")
    .addEventListener("input", renderPlayerTable);
  document
    .getElementById("bookingSearch")
    .addEventListener("input", renderBookingTable);
  reportDate?.addEventListener("input", renderBookingTable);

  document
    .getElementById("sessionForm")
    .addEventListener("submit", handleSessionSubmit);
  document
    .getElementById("playerForm")
    .addEventListener("submit", handlePlayerSubmit);
  document
    .getElementById("bookingForm")
    .addEventListener("submit", handleBookingSubmit);

  document
    .getElementById("sessionsTable")
    .addEventListener("click", handleTableAction);
  document
    .getElementById("playersTable")
    .addEventListener("click", handleTableAction);
  document
    .getElementById("bookingTable")
    .addEventListener("click", handleTableAction);
}

async function loadData() {
  try {
    [sessions, players, bookings] = await Promise.all([
      fetchSessions(),
      fetchPlayers(),
      fetchBookings(),
    ]);
    await refreshViews();
  } catch (error) {
    showToast(error.message || "Failed to load data.", "error");
  }
}

async function refreshViews() {
  renderSummary();
  renderTodaySessions();
  renderSessionTable();
  renderPlayerTable();
  renderBookingTable();
  renderCalendar();
  populatePlayerDropdown();
  populateSessionSelect();
}

function renderSummary() {
  const today = new Date().toISOString().slice(0, 10);
  const todaySessions = sessions.filter(
    (session) => session.session_date === today,
  );
  const upcomingSessions = sessions.filter(
    (session) => session.session_date > today,
  );
  const unpaidCount = bookings.filter(
    (booking) => booking.payment_status !== "paid",
  ).length;

  document.getElementById("todaySessionsCount").textContent = String(
    todaySessions.length,
  );
  document.getElementById("upcomingSessionsCount").textContent = String(
    upcomingSessions.length,
  );
  document.getElementById("unpaidPlayersCount").textContent =
    String(unpaidCount);

  fetchMonthlyRevenue()
    .then((value) => {
      document.getElementById("monthlyRevenue").textContent =
        formatCurrency(value);
    })
    .catch(() => {
      document.getElementById("monthlyRevenue").textContent = formatCurrency(0);
    });
}

function renderTodaySessions() {
  const query = document.getElementById("dashboardSearch").value.toLowerCase();
  const today = new Date().toISOString().slice(0, 10);
  const filtered = sessions.filter((session) => {
    const match = `${session.title} ${session.court}`
      .toLowerCase()
      .includes(query);
    return session.session_date === today && match;
  });

  const rows = filtered.map((session) => {
    const count = bookings.filter(
      (booking) => booking.session_id === session.id,
    ).length;
    return `
      <tr>
        <td>${safeText(session.title)}</td>
        <td>${formatDate(session.session_date)}</td>
        <td>${formatTime(session.start_time)} - ${formatTime(session.end_time)}</td>
        <td>${safeText(session.court)}</td>
        <td>${safeText(session.category)}</td>
        <td>${count}/${session.max_players}</td>
      </tr>
    `;
  });

  document.getElementById("todaySessionsTable").innerHTML =
    rows.join("") ||
    '<tr><td colspan="6">No sessions scheduled for today.</td></tr>';
}

function renderSessionTable() {
  const query = document.getElementById("sessionsSearch").value.toLowerCase();
  const filtered = sessions.filter((session) => {
    return [session.title, session.court, session.category].some((value) =>
      String(value).toLowerCase().includes(query),
    );
  });

  const rows = filtered.map((session) => {
    const count = bookings.filter(
      (booking) => booking.session_id === session.id,
    ).length;
    return `
      <tr>
        <td>${safeText(session.title)}</td>
        <td>${formatDate(session.session_date)}</td>
        <td>${formatTime(session.start_time)} - ${formatTime(session.end_time)}</td>
        <td>${safeText(session.court)}</td>
        <td>${safeText(session.category)}</td>
        <td>${count}/${session.max_players}</td>
        <td>${formatCurrency(session.price)}</td>
        <td>
          <button class="small-button" data-action="edit-session" data-id="${session.id}">Edit</button>
          <button class="small-button" data-action="view-players" data-id="${session.id}">Players</button>
          <button class="small-button" data-action="assign-player" data-id="${session.id}">Assign</button>
          <button class="small-button" data-action="delete-session" data-id="${session.id}">Delete</button>
        </td>
      </tr>
    `;
  });

  document.getElementById("sessionsTable").innerHTML =
    rows.join("") || '<tr><td colspan="8">No sessions found.</td></tr>';
}

function renderPlayerTable() {
  const query = document.getElementById("playersSearch").value.toLowerCase();
  const filtered = players.filter((player) => {
    return [player.full_name, player.phone, player.skill_level].some((value) =>
      String(value).toLowerCase().includes(query),
    );
  });

  const rows = filtered.map((player) => {
    return `
      <tr>
        <td>${safeText(player.full_name)}</td>
        <td>${safeText(player.phone)}</td>
        <td>${safeText(player.skill_level)}</td>
        <td>${safeText(player.notes)}</td>
        <td>
          <button class="small-button" data-action="edit-player" data-id="${player.id}">Edit</button>
          <button class="small-button" data-action="delete-player" data-id="${player.id}">Delete</button>
        </td>
      </tr>
    `;
  });

  document.getElementById("playersTable").innerHTML =
    rows.join("") || '<tr><td colspan="5">No players added yet.</td></tr>';
}

function renderBookingTable() {
  const query = document.getElementById("bookingSearch").value.toLowerCase();

  const selectedDate = reportDate?.value || "";

  const filtered = bookings.filter((booking) => {
    const sessionDate = booking.session?.session_date || "";

    if (selectedDate && sessionDate !== selectedDate) {
      return false;
    }

    // SEARCH FILTER
    return [
      booking.player?.full_name,
      booking.session?.title,
      booking.payment_status,
      booking.attendance_status,
    ].some((value) =>
      String(value || "")
        .toLowerCase()
        .includes(query),
    );
  });

  const rows = filtered.map((booking) => {
    return `
      <tr>
        <td>${safeText(booking.player?.full_name)}</td>

        <td>
          ${safeText(booking.session?.title)}
          <br>
          <small style="color: var(--muted)">
            ${formatDate(booking.session?.session_date)}
          </small>
        </td>

        <td>${safeText(booking.payment_status)}</td>

        <td>${safeText(booking.attendance_status)}</td>

        <td>
          <button
            class="small-button"
            data-action="edit-booking"
            data-id="${booking.id}"
          >
            Update
          </button>

          <button
            class="small-button"
            data-action="delete-booking"
            data-id="${booking.id}"
          >
            Remove
          </button>
        </td>
      </tr>
    `;
  });

  document.getElementById("bookingTable").innerHTML =
    rows.join("") || '<tr><td colspan="5">No bookings available.</td></tr>';
}

function renderCalendar() {
  const weekDays = [
    "Sunday",
    "Monday",
    "Tuesday",
    "Wednesday",
    "Thursday",
    "Friday",
    "Saturday",
  ];

  const today = new Date();

  const calendarDays = Array.from({ length: 7 }, (_, index) => {
    const date = new Date(today);

    // START FROM TODAY
    date.setDate(today.getDate() + index);

    const isoDay = `${date.getFullYear()}-${String(
      date.getMonth() + 1,
    ).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;

    const daySessions = sessions.filter(
      (session) => session.session_date === isoDay,
    );

    return {
      label: weekDays[date.getDay()],
      date: formatDate(isoDay),
      sessions: daySessions,
    };
  });

  const content = calendarDays
    .map((day, index) => {
      const items = day.sessions
        .map((session) => {
          return `
            <div class="event-card">
              <strong>${safeText(session.title)}</strong>

              <small>
                ${safeText(session.court)}
                •
                ${formatTime(session.start_time)}
                -
                ${formatTime(session.end_time)}
              </small>
            </div>
          `;
        })
        .join("");

      return `
        <div class="calendar-day ${index === 0 ? "today-card" : ""}">
          <h3>${day.label}</h3>

          <p class="hint">${day.date}</p>

          ${items || '<p class="hint">No sessions</p>'}
        </div>
      `;
    })
    .join("");

  document.getElementById("weekCalendar").innerHTML = content;
}

function populatePlayerDropdown() {
  const select = document.getElementById("bookingPlayer");
  if (!select) return;
  select.innerHTML = players
    .map(
      (player) =>
        `<option value="${player.id}">${safeText(player.full_name)} (${safeText(player.skill_level)})</option>`,
    )
    .join("");
}

function populateSessionSelect() {
  // no session select currently used in form, reserved for future enhancements
}

function openSessionForm(session = null) {
  state.currentSession = session;
  document.getElementById("sessionModalTitle").textContent = session
    ? "Edit session"
    : "New session";
  document.getElementById("sessionId").value = session?.id ?? "";
  document.getElementById("sessionTitle").value = session?.title ?? "";

  // Format date as YYYY-MM-DD for input type="date"
  if (session?.session_date) {
    const dateStr = String(session.session_date);
    document.getElementById("sessionDate").value = dateStr.includes("-")
      ? dateStr
      : "";
  } else {
    document.getElementById("sessionDate").value = "";
  }

  // Format time as HH:MM for input type="time" (remove seconds if present)
  if (session?.start_time) {
    const timeStr = String(session.start_time).split(":").slice(0, 2).join(":");
    document.getElementById("sessionStart").value = timeStr;
  } else {
    document.getElementById("sessionStart").value = "";
  }

  if (session?.end_time) {
    const timeStr = String(session.end_time).split(":").slice(0, 2).join(":");
    document.getElementById("sessionEnd").value = timeStr;
  } else {
    document.getElementById("sessionEnd").value = "";
  }

  document.getElementById("sessionCourt").value = session?.court ?? "";
  document.getElementById("sessionCategory").value =
    session?.category ?? "Beginner";
  document.getElementById("sessionCapacity").value = session?.max_players ?? 8;
  document.getElementById("sessionPrice").value = session?.price ?? 0;
  openModal("sessionModal");
}

function openPlayerForm(player = null) {
  state.currentPlayer = player;
  document.getElementById("playerModalTitle").textContent = player
    ? "Edit player"
    : "New player";
  document.getElementById("playerId").value = player?.id ?? "";
  document.getElementById("playerName").value = player?.full_name ?? "";
  document.getElementById("playerPhone").value = player?.phone ?? "";
  document.getElementById("playerSkill").value =
    player?.skill_level ?? "Beginner";
  document.getElementById("playerNotes").value = player?.notes ?? "";
  openModal("playerModal");
}

function openBookingForm(sessionId, booking = null) {
  state.currentBooking = booking;
  document.getElementById("bookingModalTitle").textContent = booking
    ? "Update booking"
    : "Assign player";
  document.getElementById("bookingId").value = booking?.id ?? "";
  document.getElementById("bookingSessionId").value = sessionId;

  const playerSelect = document.getElementById("bookingPlayer");
  if (booking?.player_id) {
    playerSelect.value = booking.player_id;
  } else if (players.length > 0) {
    playerSelect.value = players[0].id;
  }

  document.getElementById("bookingStatus").value =
    booking?.payment_status ?? "unpaid";
  document.getElementById("bookingAttendance").value =
    booking?.attendance_status ?? "pending";
  openModal("bookingModal");
}

function openSessionPlayersModal(sessionId) {
  const session = sessions.find((item) => item.id === sessionId);
  if (!session) return;

  const sessionBookings = bookings.filter(
    (booking) => booking.session_id === sessionId,
  );
  document.getElementById("sessionPlayersModalTitle").textContent =
    `Players in ${safeText(session.title)}`;

  if (sessionBookings.length === 0) {
    document.getElementById("sessionPlayersTableBody").innerHTML =
      '<tr><td colspan="3">No players assigned yet.</td></tr>';
  } else {
    const rows = sessionBookings
      .map((booking) => {
        return `
          <tr>
            <td>${safeText(booking.player?.full_name)}</td>
            <td>${safeText(booking.player?.skill_level)}</td>
            <td>
              <span style="color: ${booking.payment_status === "paid" ? "#16a34a" : booking.payment_status === "partial" ? "#f59e0b" : "#dc2626"}">
                ${safeText(booking.payment_status)}
              </span>
            </td>
          </tr>
        `;
      })
      .join("");
    document.getElementById("sessionPlayersTableBody").innerHTML = rows;
  }

  openModal("sessionPlayersModal");
}

async function handleSessionSubmit(event) {
  event.preventDefault();
  const id = document.getElementById("sessionId").value;
  const payload = {
    title: safeText(document.getElementById("sessionTitle").value),
    session_date: document.getElementById("sessionDate").value,
    start_time: document.getElementById("sessionStart").value,
    end_time: document.getElementById("sessionEnd").value,
    court: safeText(document.getElementById("sessionCourt").value),
    category: document.getElementById("sessionCategory").value,
    max_players: Number(document.getElementById("sessionCapacity").value),
    price: Number(document.getElementById("sessionPrice").value),
  };

  try {
    if (id) {
      await updateSession(id, payload);
      showToast("Session updated.", "success");
    } else {
      await createSession(payload);
      showToast("Session created.", "success");
    }
    closeModal("sessionModal");
    await loadData();
  } catch (error) {
    showToast(error.message || "Unable to save session.", "error");
  }
}

async function handlePlayerSubmit(event) {
  event.preventDefault();
  const id = document.getElementById("playerId").value;
  const payload = {
    full_name: safeText(document.getElementById("playerName").value),
    phone: safeText(document.getElementById("playerPhone").value),
    skill_level: document.getElementById("playerSkill").value,
    notes: safeText(document.getElementById("playerNotes").value),
  };

  try {
    if (id) {
      await updatePlayer(id, payload);
      showToast("Player updated.", "success");
    } else {
      await createPlayer(payload);
      showToast("Player created.", "success");
    }
    closeModal("playerModal");
    await loadData();
  } catch (error) {
    showToast(error.message || "Unable to save player.", "error");
  }
}

async function handleBookingSubmit(event) {
  event.preventDefault();
  const bookingId = document.getElementById("bookingId").value;
  const sessionId = document.getElementById("bookingSessionId").value;
  const payload = {
    session_id: sessionId,
    player_id: document.getElementById("bookingPlayer").value,
    payment_status: document.getElementById("bookingStatus").value,
    attendance_status: document.getElementById("bookingAttendance").value,
  };

  try {
    if (bookingId) {
      await updateBooking(bookingId, payload);
      showToast("Booking updated.", "success");
    } else {
      const session = sessions.find((item) => item.id === sessionId);
      await createBooking({
        ...payload,
        max_players: session?.max_players ?? 0,
      });
      showToast("Player assigned.", "success");
    }
    closeModal("bookingModal");
    await loadData();
  } catch (error) {
    showToast(error.message || "Unable to save booking.", "error");
  }
}

async function handleTableAction(event) {
  const button = event.target.closest("button");
  if (!button) return;
  const action = button.dataset.action;
  const id = button.dataset.id;

  if (action === "edit-session") {
    const session = sessions.find((item) => item.id === id);
    openSessionForm(session);
    return;
  }

  if (action === "delete-session") {
    if (confirm("Delete this session?")) {
      await deleteSession(id);
      showToast("Session deleted.", "success");
      await loadData();
    }
    return;
  }

  if (action === "assign-player") {
    openBookingForm(id);
    return;
  }

  if (action === "view-players") {
    openSessionPlayersModal(id);
    return;
  }

  if (action === "edit-player") {
    const player = players.find((item) => item.id === id);
    openPlayerForm(player);
    return;
  }

  if (action === "delete-player") {
    if (confirm("Remove this player?")) {
      await deletePlayer(id);
      showToast("Player removed.", "success");
      await loadData();
    }
    return;
  }

  if (action === "edit-booking") {
    const booking = bookings.find((item) => item.id === id);
    openBookingForm(booking.session_id, booking);
    return;
  }

  if (action === "delete-booking") {
    if (confirm("Remove this booking?")) {
      await deleteBooking(id);
      showToast("Booking removed.", "success");
      await loadData();
    }
    return;
  }
}

const reportDate = document.getElementById("reportDate");

init();
