
// ============================================
// FITTRACK - COMPLETE FRONTEND SCRIPT
// ============================================

const API_URL = "/api/workouts";

// Workout library
const workouts = [
    { name: "Chest Strength", bodyPart: "Chest", difficulty: "Intermediate", duration: "45 min", calories: "300 kcal" },
    { name: "Back Builder", bodyPart: "Back", difficulty: "Intermediate", duration: "50 min", calories: "350 kcal" },
    { name: "Leg Power", bodyPart: "Legs", difficulty: "Advanced", duration: "60 min", calories: "450 kcal" },
    { name: "Biceps Focus", bodyPart: "Biceps", difficulty: "Beginner", duration: "35 min", calories: "220 kcal" },
    { name: "Triceps Strength", bodyPart: "Triceps", difficulty: "Beginner", duration: "35 min", calories: "220 kcal" },
    { name: "Shoulder Builder", bodyPart: "Shoulders", difficulty: "Intermediate", duration: "45 min", calories: "280 kcal" },
    { name: "Core Workout", bodyPart: "Core", difficulty: "Beginner", duration: "30 min", calories: "200 kcal" }
];

// MongoDB workouts are the source of truth
let workoutHistory = [];

let profile = JSON.parse(localStorage.getItem("fitTrackProfile")) || {
    name: "User",
    email: "",
    age: "",
    weight: "",
    height: "",
    goal: ""
};

// ============================================
// HELPER FUNCTIONS
// ============================================

function getElement(id) {
    return document.getElementById(id);
}

function getWorkoutName(workout) {
    return workout.exercise || workout.name || "Workout";
}

function getLocalDateKey(value) {
    const date = new Date(value);

    if (Number.isNaN(date.getTime())) return "";

    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");

    return `${year}-${month}-${day}`;
}

function formatDate(value) {
    const date = new Date(value);

    if (Number.isNaN(date.getTime())) return "Unknown date";

    return date.toLocaleDateString("en-IN", {
        day: "numeric",
        month: "short",
        year: "numeric"
    });
}

function createTextElement(tag, className, text) {
    const element = document.createElement(tag);
    if (className) element.className = className;
    element.textContent = text;
    return element;
}

// ============================================
// LOAD WORKOUTS FROM MONGODB
// ============================================

async function loadWorkouts() {
    try {
        const response = await fetch(API_URL);

        if (!response.ok) {
            throw new Error("Could not retrieve workouts.");
        }

        const data = await response.json();

        workoutHistory = Array.isArray(data)
            ? data
            : (data.workouts || []);

        workoutHistory.sort((a, b) =>
            new Date(b.date) - new Date(a.date)
        );

        updateDashboard();
        updateProgress();
        updateHistory();

    } catch (error) {
        console.error("Workout loading error:", error);
        alert("Could not load workouts. Please check that your server and MongoDB are running.");
    }
}

// ============================================
// PAGE NAVIGATION
// ============================================

function showPage(pageId, button) {
    document.querySelectorAll(".page").forEach(page => {
        page.classList.remove("active-page");
    });

    const selectedPage = getElement(pageId);

    if (selectedPage) {
        selectedPage.classList.add("active-page");
    }

    document.querySelectorAll(".nav-btn").forEach(btn => {
        btn.classList.remove("active");
    });

    if (button) button.classList.add("active");

    const titles = {
        dashboard: "Dashboard",
        workouts: "Workouts",
        progress: "Progress",
        history: "Workout History",
        profile: "Profile"
    };

    if (getElement("pageTitle")) {
        getElement("pageTitle").textContent =
            titles[pageId] || "FitTrack";
    }

    updateDashboard();
    updateProgress();
    updateHistory();
    loadProfile();
}

function showPageByName(pageId) {
    document.querySelectorAll(".nav-btn").forEach(button => {
        if (button.textContent.toLowerCase().includes(pageId)) {
            showPage(pageId, button);
        }
    });
}

// ============================================
// WORKOUT LIBRARY
// ============================================

function displayWorkouts(filter = "All", clickedButton = null) {
    const container = getElement("workoutLibrary");

    if (!container) return;

    container.innerHTML = "";

    document.querySelectorAll(".filter-btn").forEach(button => {
        button.classList.remove("active");
    });

    if (clickedButton) clickedButton.classList.add("active");

    const filtered = filter === "All"
        ? workouts
        : workouts.filter(workout => workout.bodyPart === filter);

    filtered.forEach(workout => {
        const card = document.createElement("div");
        card.className = "workout-card";

        card.appendChild(createTextElement(
            "span", "workout-tag", workout.bodyPart
        ));

        card.appendChild(createTextElement(
            "h3", "", workout.name
        ));

        card.appendChild(createTextElement(
            "p", "", `Difficulty: ${workout.difficulty}`
        ));

        card.appendChild(createTextElement(
            "p", "", `⏱️ ${workout.duration}   🔥 ${workout.calories}`
        ));

        const button = createTextElement(
            "button", "primary-btn", "Start Workout"
        );

        button.type = "button";
        button.addEventListener("click", () => {
            startWorkout(workout.name);
        });

        card.appendChild(button);
        container.appendChild(card);
    });
}

function filterBodyPart(bodyPart) {
    const workoutsPage = getElement("workouts");

    document.querySelectorAll(".page").forEach(page => {
        page.classList.remove("active-page");
    });

    if (workoutsPage) {
        workoutsPage.classList.add("active-page");
    }

    document.querySelectorAll(".nav-btn").forEach(button => {
        button.classList.remove("active");

        if (button.textContent.toLowerCase().includes("workouts")) {
            button.classList.add("active");
        }
    });

    if (getElement("pageTitle")) {
        getElement("pageTitle").textContent = "Workouts";
    }

    const matchingButton = [...document.querySelectorAll(".filter-btn")]
        .find(button => button.textContent.trim() === bodyPart);

    displayWorkouts(bodyPart, matchingButton);
}

// ============================================
// START WORKOUT
// ============================================

function startWorkout(workoutName) {
    const selected = workouts.find(w => w.name === workoutName);

    if (!selected) return;

    getElement("workoutName").value = selected.name;
    getElement("workoutBodyPart").value = selected.bodyPart;
    getElement("workoutDuration").value = parseInt(selected.duration);
    getElement("workoutCalories").value = parseInt(selected.calories);

    openWorkoutModal();
}

// ============================================
// WORKOUT MODAL
// ============================================

function openWorkoutModal() {
    getElement("workoutModal")?.classList.add("show");
}

function closeWorkoutModal() {
    getElement("workoutModal")?.classList.remove("show");
}

window.addEventListener("click", function(event) {
    const modal = getElement("workoutModal");

    if (event.target === modal) {
        closeWorkoutModal();
    }
});

// ============================================
// SAVE WORKOUT TO MONGODB
// ============================================

async function saveWorkout() {
    const name = getElement("workoutName").value.trim();
    const bodyPart = getElement("workoutBodyPart").value;
    const duration = Number(getElement("workoutDuration").value);
    const calories = Number(getElement("workoutCalories").value);
    const notes = getElement("workoutNotes").value.trim();

    if (!name) {
        alert("Please enter workout name.");
        return;
    }

    if (!Number.isFinite(duration) || duration <= 0) {
        alert("Please enter a valid workout duration.");
        return;
    }

    if (!Number.isFinite(calories) || calories < 0) {
        alert("Please enter valid calories.");
        return;
    }

    const workout = {
        exercise: name,
        bodyPart,
        duration,
        calories,
        notes
    };

    try {
        const response = await fetch(API_URL, {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify(workout)
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message || "Could not save workout.");
        }

        // Reload from database so MongoDB IDs are used
        await loadWorkouts();

        getElement("workoutName").value = "";
        getElement("workoutDuration").value = "";
        getElement("workoutCalories").value = "";
        getElement("workoutNotes").value = "";

        closeWorkoutModal();

        alert("Workout saved successfully!");

    } catch (error) {
        console.error("Save error:", error);
        alert(error.message || "Could not save workout.");
    }
}

// ============================================
// DASHBOARD
// ============================================

function updateDashboard() {
    const count = workoutHistory.length;

    const totalDuration = workoutHistory.reduce(
        (sum, workout) => sum + Number(workout.duration || 0), 0
    );

    const totalCalories = workoutHistory.reduce(
        (sum, workout) => sum + Number(workout.calories || 0), 0
    );

    if (getElement("workoutCount")) {
        getElement("workoutCount").textContent = count;
    }

    if (getElement("totalTime")) {
        getElement("totalTime").textContent = totalDuration + " min";
    }

    if (getElement("totalCalories")) {
        getElement("totalCalories").textContent = totalCalories + " kcal";
    }

    const weeklyGoal = 5;
    const weeklyCount = getThisWeekCount();

    if (getElement("goalText")) {
        getElement("goalText").textContent =
            `${weeklyCount} / ${weeklyGoal} workouts`;
    }

    if (getElement("goalProgress")) {
        getElement("goalProgress").style.width =
            Math.min((weeklyCount / weeklyGoal) * 100, 100) + "%";
    }

    if (getElement("streakValue")) {
        getElement("streakValue").textContent =
            calculateStreak() + " Days";
    }

    const recent = getElement("recentActivity");

    if (!recent) return;

    recent.innerHTML = "";

    if (count === 0) {
        recent.innerHTML = `
            <div class="empty-state">
                <div>🏃</div>
                <p>No workouts yet</p>
                <small>Start your first workout!</small>
            </div>
        `;
        return;
    }

    workoutHistory.slice(0, 3).forEach(workout => {
        const item = document.createElement("div");
        item.className = "history-item";

        const details = document.createElement("div");

        details.appendChild(createTextElement(
            "h3", "", getWorkoutName(workout)
        ));

        details.appendChild(createTextElement(
            "p", "",
            `${workout.bodyPart || "Workout"} • ${formatDate(workout.date)}`
        ));

        item.appendChild(details);

        item.appendChild(createTextElement(
            "strong", "", `${workout.duration} min`
        ));

        recent.appendChild(item);
    });
}

// ============================================
// WEEKLY GOAL
// ============================================

function getThisWeekCount() {
    const today = new Date();
    const monday = new Date(today);

    monday.setHours(0, 0, 0, 0);
    monday.setDate(today.getDate() - ((today.getDay() + 6) % 7));

    return workoutHistory.filter(workout => {
        const date = new Date(workout.date);

        return !Number.isNaN(date.getTime()) && date >= monday && date <= today;
    }).length;
}

// ============================================
// WORKOUT HISTORY
// ============================================

function updateHistory() {
    const historyList = getElement("historyList");

    if (!historyList) return;

    historyList.innerHTML = "";

    if (workoutHistory.length === 0) {
        historyList.innerHTML = `
            <div class="empty-state">
                <div>📅</div>
                <p>No workout history</p>
                <small>Your completed workouts will appear here.</small>
            </div>
        `;
        return;
    }

    workoutHistory.forEach(workout => {
        const item = document.createElement("div");
        item.className = "history-item";

        const details = document.createElement("div");

        details.appendChild(createTextElement(
            "h3", "", getWorkoutName(workout)
        ));

        details.appendChild(createTextElement(
            "p", "",
            `${workout.bodyPart || "Workout"} • ${formatDate(workout.date)} • ${workout.duration} min • ${workout.calories || 0} kcal`
        ));

        item.appendChild(details);

        const deleteButton = createTextElement(
            "button", "text-btn", "Delete"
        );

        deleteButton.type = "button";
        deleteButton.addEventListener("click", () => {
            deleteWorkout(workout._id);
        });

        item.appendChild(deleteButton);
        historyList.appendChild(item);
    });
}

// ============================================
// DELETE WORKOUT FROM MONGODB
// ============================================


async function deleteWorkout(id) {
    if (!id) {
        alert("Workout ID is missing.");
        return;
    }

    if (!confirm("Are you sure you want to delete this workout?")) {
        return;
    }

    try {
        const response = await fetch(`${API_URL}/${encodeURIComponent(id)}`, {
            method: "DELETE",
            headers: {
                "Accept": "application/json"
            }
        });

        const responseText = await response.text();

        let data;

        try {
            data = JSON.parse(responseText);
        } catch {
            throw new Error(
                `Server returned invalid JSON (HTTP ${response.status}). Check the backend response.`
            );
        }

        if (!response.ok) {
            throw new Error(data.message || "Could not delete workout.");
        }

        await loadWorkouts();

        alert("Workout deleted successfully!");

    } catch (error) {
        console.error("Delete error:", error);
        alert(error.message || "Could not delete workout.");
    }
}

// ============================================
// STREAK CALCULATION
// ============================================

function calculateStreak() {
    if (workoutHistory.length === 0) return 0;

    const workoutDates = new Set(
        workoutHistory
            .map(workout => getLocalDateKey(workout.date))
            .filter(Boolean)
    );

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    let checkDate = new Date(today);

    // If there was no workout today, check yesterday
    if (!workoutDates.has(getLocalDateKey(checkDate))) {
        checkDate.setDate(checkDate.getDate() - 1);
    }

    let streak = 0;

    while (workoutDates.has(getLocalDateKey(checkDate))) {
        streak++;
        checkDate.setDate(checkDate.getDate() - 1);
    }

    return streak;
}

// ============================================
// PROFILE
// ============================================

function saveProfile() {
    profile.name = getElement("profileName").value;
    profile.email = getElement("profileEmail").value;
    profile.age = getElement("profileAge").value;
    profile.weight = getElement("profileWeight").value;
    profile.height = getElement("profileHeight").value;
    profile.goal = getElement("fitnessGoal").value;

    localStorage.setItem("fitTrackProfile", JSON.stringify(profile));

    loadProfile();

    alert("Profile saved successfully!");
}

function loadProfile() {
    if (getElement("profileName")) {
        getElement("profileName").value = profile.name || "";
    }

    if (getElement("profileEmail")) {
        getElement("profileEmail").value = profile.email || "";
    }

    if (getElement("profileAge")) {
        getElement("profileAge").value = profile.age || "";
    }

    if (getElement("profileWeight")) {
        getElement("profileWeight").value = profile.weight || "";
    }

    if (getElement("profileHeight")) {
        getElement("profileHeight").value = profile.height || "";
    }

    if (getElement("fitnessGoal")) {
        getElement("fitnessGoal").value = profile.goal || "";
    }

    if (getElement("userName")) {
        getElement("userName").textContent = profile.name || "User";
    }

    const avatar = document.querySelector(".user-avatar");

    if (avatar) {
        avatar.textContent = profile.name
            ? profile.name.charAt(0).toUpperCase()
            : "U";
    }
}

// ============================================
// PROGRESS AND WEEKLY CHART
// ============================================

function updateProgress() {
    const count = workoutHistory.length;

    const duration = workoutHistory.reduce(
        (total, workout) => total + Number(workout.duration || 0), 0
    );

    const calories = workoutHistory.reduce(
        (total, workout) => total + Number(workout.calories || 0), 0
    );

    if (getElement("progressWorkouts")) {
        getElement("progressWorkouts").textContent = count;
    }

    if (getElement("progressDuration")) {
        getElement("progressDuration").textContent = duration + " min";
    }

    if (getElement("progressCalories")) {
        getElement("progressCalories").textContent = calories + " kcal";
    }

    updateWeeklyChart();
}

function updateWeeklyChart() {
    const chart = document.querySelector(".simple-chart");

    if (!chart) return;

    chart.innerHTML = "";

    const today = new Date();
    const monday = new Date(today);

    monday.setHours(0, 0, 0, 0);
    monday.setDate(today.getDate() - ((today.getDay() + 6) % 7));

    const days = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
    const counts = [];

    for (let i = 0; i < 7; i++) {
        const date = new Date(monday);
        date.setDate(monday.getDate() + i);

        const key = getLocalDateKey(date);

        const count = workoutHistory.filter(workout =>
            getLocalDateKey(workout.date) === key
        ).length;

        counts.push(count);
    }

    const maximum = Math.max(...counts, 1);

    counts.forEach((count, index) => {
        const bar = document.createElement("div");
        bar.className = "chart-bar";

        const height = count === 0
            ? 3
            : Math.max((count / maximum) * 100, 8);

        bar.style.height = height + "%";
        bar.title = `${count} workout(s)`;

        const label = document.createElement("span");
        label.textContent = days[index];

        bar.appendChild(label);
        chart.appendChild(bar);
    });
}

// ============================================
// LOGIN SYSTEM
// ============================================

function initializeLogin() {
    const loginPage = getElement("loginPage");
    const loginForm = getElement("loginForm");
    const app = getElement("app");

    if (!loginPage || !loginForm) return;

    const loggedInUser = localStorage.getItem("fitTrackUser");

    if (loggedInUser) {
        loginPage.style.display = "none";
        app?.classList.remove("app-hidden");
    } else {
        loginPage.style.display = "flex";
        app?.classList.add("app-hidden");
    }

    loginForm.addEventListener("submit", function(event) {
        event.preventDefault();

        const userId = getElement("loginId").value.trim();
        const password = getElement("loginPassword").value.trim();

        if (!userId || !password) {
            alert("Please enter User ID and Password.");
            return;
        }

        // This is the existing demo login, not secure authentication.
        localStorage.setItem("fitTrackUser", userId);

        loginPage.style.display = "none";
        app?.classList.remove("app-hidden");

        loadWorkouts();
    });
}

// ============================================
// INITIALIZE FITTRACK
// ============================================

document.addEventListener("DOMContentLoaded", function() {
    displayWorkouts("All");
    loadProfile();
    initializeLogin();

    if (localStorage.getItem("fitTrackUser")) {
        loadWorkouts();
    }
});
