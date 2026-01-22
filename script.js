// ====== Firebase config ======
 const firebaseConfig = {
    apiKey: "AIzaSyBO2qhcQ5EzhoQu9N4-lxz-qx3oDhZ_ivk",
    authDomain: "wishlist-ntbm.firebaseapp.com",
    projectId: "wishlist-ntbm",
    storageBucket: "wishlist-ntbm.firebasestorage.app",
    messagingSenderId: "783247938383",
    appId: "1:783247938383:web:c558b8d75acb16656eeb3a",
    measurementId: "G-6HC1M604BS"
  };


firebase.initializeApp(firebaseConfig);
const auth = firebase.auth();
const db = firebase.firestore();

const loginBtn = document.getElementById("loginBtn");
const logoutBtn = document.getElementById("logoutBtn");
const goalInput = document.getElementById("goalInput");
const addGoalBtn = document.getElementById("addGoal");
const goalList = document.getElementById("goalList");

let userId = null;
let goals = [];

// ====== AUTH ======
loginBtn.addEventListener("click", () => {
  const provider = new firebase.auth.GoogleAuthProvider();
  auth.signInWithPopup(provider);
});

logoutBtn.addEventListener("click", () => auth.signOut());

auth.onAuthStateChanged(user => {
  if (user) {
    userId = user.uid;
    loginBtn.style.display = "none";
    logoutBtn.style.display = "block";
    loadGoals();
  } else {
    userId = null;
    loginBtn.style.display = "block";
    logoutBtn.style.display = "none";
    goalList.innerHTML = "";
  }
});

// ====== FIRESTORE ======
function loadGoals() {
  db.collection("metas")
    .where("userId", "==", userId)
    .orderBy("createdAt")
    .onSnapshot(snapshot => {
      goals = [];
      snapshot.forEach(doc => {
        goals.push({ id: doc.id, ...doc.data() });
      });
      renderGoals();
      updateProgress();
    });
}

function addGoal() {
  const text = goalInput.value.trim();
  if (!text) return;

  db.collection("metas").add({
    userId,
    text,
    completed: false,
    createdAt: firebase.firestore.FieldValue.serverTimestamp()
  });

  goalInput.value = "";
}

function toggleGoal(id, current) {
  db.collection("metas").doc(id).update({
    completed: !current
  });
}

function deleteGoal(id) {
  db.collection("metas").doc(id).delete();
}

// ====== UI ======
function renderGoals() {
  goalList.innerHTML = "";
  goals.forEach(goal => {
    const li = document.createElement("li");
    li.className = goal.completed ? "completed" : "";

    li.innerHTML = `
      <span>${goal.text}</span>
      <div>
        <button onclick="toggleGoal('${goal.id}', ${goal.completed})">✔</button>
        <button onclick="deleteGoal('${goal.id}')">🗑</button>
      </div>
    `;
    goalList.appendChild(li);
  });
}

function updateProgress() {
  const completed = goals.filter(g => g.completed).length;
  const total = goals.length;
  const percent = total === 0 ? 0 : Math.round((completed / total) * 100);

  document.getElementById("progressText").textContent = `Progreso: ${percent}%`;
  document.querySelector(".progress").style.width = percent + "%";
}

addGoalBtn.addEventListener("click", addGoal);
goalInput.addEventListener("keypress", e => {
  if (e.key === "Enter") addGoal();
});
