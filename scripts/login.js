import { signIn, signOut } from "./auth.js";
import { showToast } from "./utils.js";

document.addEventListener("DOMContentLoaded", async () => {
  // Set up login form
  const form = document.getElementById("loginForm");
  const emailInput = document.getElementById("email");
  const passwordInput = document.getElementById("password");
  const signOutBtn = document.getElementById("signOutLoginBtn");

  if (!form || !emailInput || !passwordInput) {
    showToast("Form elements not found.", "error");
    return;
  }

  // Show sign out button if one exists
  if (signOutBtn) {
    signOutBtn.addEventListener("click", async () => {
      await signOut();
      showToast("Signed out.", "info");
      emailInput.value = "";
      passwordInput.value = "";
    });
  }

  form.addEventListener("submit", async (event) => {
    event.preventDefault();

    const username = emailInput.value.trim().toLowerCase();
    const password = passwordInput.value;

    const usernameMap = {
      sanns: "admin@sannspadel.com",
      yelivio: "yelivio96@gmail.com",
    };

    const email = usernameMap[username];

    if (!username || !password) {
      showToast("Please enter username and password.", "warning");
      return;
    }

    if (!email) {
      showToast("Username not found.", "error");
      return;
    }

    try {
      const { error } = await signIn(email, password);
      if (error) {
        showToast(error.message ?? "Login failed.", "error");
        return;
      }

      showToast("Signed in successfully.", "success");
      // Wait a moment for auth to settle before redirecting
      await new Promise((resolve) => setTimeout(resolve, 300));
      window.location.href = "dashboard.html";
    } catch (err) {
      showToast(err.message ?? "An error occurred.", "error");
    }
  });
});
