
// TICKME - SUPABASE CONNECTION

const SUPABASE_URL = "https://hnuuyrusqkrjedhbwdhn.supabase.co";
const SUPABASE_KEY = "sb_publishable_R_pCNJY8FBuV7tWWviPB2A_v3kjN95v";

const db = window.supabase.createClient(
  SUPABASE_URL,
  SUPABASE_KEY
);

// SHOW LOGIN
function showLogin() {
  document.getElementById("loginForm").hidden = false;
  document.getElementById("signupForm").hidden = true;
  document.getElementById("message").textContent = "";
}

// SHOW SIGNUP
function showSignup() {
  document.getElementById("loginForm").hidden = true;
  document.getElementById("signupForm").hidden = false;
  document.getElementById("message").textContent = "";
}

// SIGN UP
async function signup() {
  const email = document.getElementById("signupEmail").value.trim();
  const password = document.getElementById("signupPassword").value;

  if (!email || !password) {
    return showMessage("Enter your email and password.");
  }

  if (password.length < 8) {
    return showMessage("Password must be at least 8 characters.");
  }

  const { data, error } = await db.auth.signUp({
    email,
    password
  });

  if (error) return showMessage(error.message);

  if (data.session) {
    showMessage("Account created!");
    await loadChores();
  } else {
    showMessage("Check your email to confirm your account.");
  }
}

// LOGIN
async function login() {
  const email = document.getElementById("loginEmail").value.trim();
  const password = document.getElementById("loginPassword").value;

  const { error } = await db.auth.signInWithPassword({
    email,
    password
  });

  if (error) return showMessage(error.message);

  showMessage("Welcome to TickMe!");
}

// FORGOT PASSWORD
async function forgotPassword() {
  const email = document.getElementById("loginEmail").value.trim();

  if (!email) {
    return showMessage("Enter your email address first.");
  }

  const { error } = await db.auth.resetPasswordForEmail(email, {
    redirectTo: window.location.origin + window.location.pathname
  });

  if (error) return showMessage(error.message);

  showMessage("Password reset instructions sent if the account exists.");
}

// LOGOUT
async function logout() {
  const { error } = await db.auth.signOut();

  if (error) showMessage(error.message);
}

// SHOW MESSAGES
function showMessage(message) {
  document.getElementById("message").textContent = message;
}

// CHECK LOGIN STATUS
async function checkUser() {
  const { data: { session } } = await db.auth.getSession();

  if (session) {
    await loadChores();
  } else {
    showAuth();
  }
}

function showAuth() {
  document.getElementById("authSection").hidden = false;
  document.getElementById("choreSection").hidden = true;
  showLogin();
}

async function loadChores() {
  const { data: { user } } = await db.auth.getUser();

  if (!user) return showAuth();

  document.getElementById("authSection").hidden = true;
  document.getElementById("choreSection").hidden = false;

  const { data, error } = await db
    .from("chores")
    .select("*")
    .order("created_at", { ascending: false });

  if (error) return alert(error.message);

  chores = data.map(item => ({
    id: item.id,
    title: item.title,
    completed: item.completed
  }));

  renderChores();
}

// ADD CHORE
async function addChore() {
  const input = document.getElementById("choreInput");
  const title = input.value.trim();

  if (!title) return;

  const { data: { user } } = await db.auth.getUser();

  if (!user) return showAuth();

  const { error } = await db.from("chores").insert({
    title,
    user_id: user.id
  });

  if (error) return alert(error.message);

  input.value = "";
  await loadChores();
}

// DISPLAY CHORES
let chores = [];

function renderChores() {
  const list = document.getElementById("choreList");
  const progress = document.getElementById("progress");

  list.innerHTML = "";

  chores.forEach(chore => {
    const li = document.createElement("li");

    const checkbox = document.createElement("input");
    checkbox.type = "checkbox";
    checkbox.checked = chore.completed;

    checkbox.addEventListener("change", async () => {
      const { error } = await db
        .from("chores")
        .update({ completed: checkbox.checked })
        .eq("id", chore.id);

      if (error) {
        alert(error.message);
        return loadChores();
      }

      await loadChores();
    });

    const label = document.createElement("span");
    label.textContent = " " + chore.title;

    if (chore.completed) {
      label.style.textDecoration = "line-through";
    }

    li.appendChild(checkbox);
    li.appendChild(label);
    list.appendChild(li);
  });

  const completed = chores.filter(c => c.completed).length;

  progress.textContent =
    `${completed} of ${chores.length} chores completed`;
}

// AUTHENTICATION EVENTS
db.auth.onAuthStateChange((event, session) => {
  if (event === "SIGNED_IN") {
    setTimeout(loadChores, 0);
  }

  if (event === "SIGNED_OUT") {
    showAuth();
  }

  if (event === "PASSWORD_RECOVERY") {
    showMessage("Password recovery started. Password update screen coming next.");
  }
});

// START TICKME
checkUser();
