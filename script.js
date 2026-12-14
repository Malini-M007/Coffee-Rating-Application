const coffeeGrid = document.getElementById("coffee-grid");
const statusMessage = document.getElementById("status-message");
const totalVotesEl = document.getElementById("total-votes");
const leaderNamesEl = document.getElementById("leader-names");

let statusTimer = null;
let voteQueue = Promise.resolve();

const COFFEE_TAGLINES = {
    "Espresso": "Bold, rich & velvety crema",
    "Cappuccino": "Equal parts espresso, milk & foam",
    "Latte": "Smooth steamed milk & espresso",
    "Mocha": "Rich chocolate meets espresso",
    "Americano": "Clean, crisp & deeply aromatic",
    "Flat White": "Silky microfoam over double shot",
};

function getCoffeeSvg(name) {
    const palettes = {
        "Espresso": { cup: "#3d2218", liquid: "#2c140c", foam: "#c88a4b", accent: "#f3e5d8" },
        "Cappuccino": { cup: "#6f4432", liquid: "#5a3222", foam: "#fff6eb", accent: "#c47d3b" },
        "Latte": { cup: "#8b5a42", liquid: "#9c6b4e", foam: "#fdf7ee", accent: "#e8d5c0" },
        "Mocha": { cup: "#4d2a1e", liquid: "#3b1d14", foam: "#7b4832", accent: "#d9a066" },
        "Americano": { cup: "#362018", liquid: "#24110b", foam: "#6e4230", accent: "#e6d7c6" },
        "Flat White": { cup: "#7a4d3b", liquid: "#87573f", foam: "#fffaf2", accent: "#d4b499" },
    };
    const p = palettes[name] || palettes["Espresso"];

    return `
        <svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
            <path d="M36 22 C33 16, 39 12, 36 6" fill="none" stroke="#b08968" stroke-width="2.6" stroke-linecap="round"/>
            <path d="M50 20 C47 14, 53 10, 50 4" fill="none" stroke="#b08968" stroke-width="2.6" stroke-linecap="round"/>
            <path d="M64 22 C61 16, 67 12, 64 6" fill="none" stroke="#b08968" stroke-width="2.6" stroke-linecap="round"/>
            <ellipse cx="50" cy="83" rx="34" ry="7" fill="#d9c3aa"/>
            <path d="M24 34 L72 34 L66 72 C65 78, 58 82, 48 82 C38 82, 31 78, 30 72 Z" fill="${p.cup}"/>
            <path d="M71 40 C81 40, 84 48, 82 56 C80 63, 73 65, 67 63" fill="none" stroke="${p.cup}" stroke-width="5.5" stroke-linecap="round"/>
            <ellipse cx="48" cy="34" rx="24" ry="6.5" fill="${p.liquid}"/>
            <ellipse cx="48" cy="33.5" rx="19" ry="4.2" fill="${p.foam}"/>
            <circle cx="48" cy="33.5" r="2.2" fill="${p.accent}"/>
        </svg>
    `;
}

function showStatus(message, type) {
    statusMessage.textContent = message;
    statusMessage.className = `status-message visible ${type}`;

    if (statusTimer) {
        clearTimeout(statusTimer);
    }
    statusTimer = setTimeout(() => {
        statusMessage.classList.remove("visible");
    }, 3200);
}

function renderLeaderboard(items) {
    if (!Array.isArray(items) || items.length === 0) {
        coffeeGrid.innerHTML = `<div class="loading-state">No coffee varieties found.</div>`;
        totalVotesEl.textContent = "0";
        leaderNamesEl.textContent = "No votes yet";
        return;
    }

    const sortedItems = [...items].sort((a, b) => b.votes - a.votes || a.id - b.id);
    const totalVotes = sortedItems.reduce((sum, item) => sum + item.votes, 0);
    const maxVotes = sortedItems[0].votes;
    const leaders = maxVotes > 0 ? sortedItems.filter((item) => item.votes === maxVotes) : [];

    totalVotesEl.textContent = String(totalVotes);
    if (leaders.length === 0) {
        leaderNamesEl.textContent = "Cast the first vote!";
    } else if (leaders.length === 1) {
        leaderNamesEl.textContent = `👑 ${leaders[0].name} (${maxVotes})`;
    } else {
        leaderNamesEl.textContent = `👑 Tie: ${leaders.map((l) => l.name).join(" & ")} (${maxVotes})`;
    }

    coffeeGrid.innerHTML = "";

    let currentRank = 1;
    sortedItems.forEach((item, index) => {
        if (index > 0 && item.votes < sortedItems[index - 1].votes) {
            currentRank = index + 1;
        }

        const isLeader = maxVotes > 0 && item.votes === maxVotes;
        const card = document.createElement("article");
        card.className = `coffee-card${isLeader ? " is-leader" : ""}`;
        card.dataset.id = String(item.id);

        const tagline = COFFEE_TAGLINES[item.name] || "Freshly brewed house favourite";
        const voteWord = item.votes === 1 ? "vote" : "votes";

        card.innerHTML = `
            <span class="rank-badge">#${currentRank}</span>
            ${isLeader ? `<span class="leader-badge"><span class="crown-icon" aria-hidden="true">👑</span> Most Popular</span>` : ""}
            <div class="coffee-visual">${getCoffeeSvg(item.name)}</div>
            <h2 class="coffee-name"></h2>
            <p class="coffee-tagline"></p>
            <div class="vote-display">
                <span class="vote-count">${item.votes}</span>
                <span class="vote-label">${voteWord}</span>
            </div>
            <button type="button" class="vote-btn">Vote for ${item.name}</button>
        `;

        card.querySelector(".coffee-name").textContent = item.name;
        card.querySelector(".coffee-tagline").textContent = tagline;

        const button = card.querySelector(".vote-btn");
        button.addEventListener("click", () => handleVote(item.id));

        coffeeGrid.appendChild(card);
    });
}

async function fetchItems() {
    const response = await fetch("/items");
    if (!response.ok) {
        throw new Error(`Failed to load coffee items (HTTP ${response.status})`);
    }
    const items = await response.json();
    renderLeaderboard(items);
    return items;
}

function handleVote(itemId) {
    // Queue vote requests sequentially so rapid clicks never lose votes or race UI updates
    voteQueue = voteQueue.then(async () => {
        try {
            const response = await fetch(`/items/${itemId}/vote`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                },
            });

            const data = await response.json().catch(() => ({}));
            if (!response.ok) {
                const errorMsg = data.error || `Server error (HTTP ${response.status})`;
                showStatus(`Could not record vote: ${errorMsg}`, "error");
                return;
            }

            // Update the clicked card directly from the server's POST JSON response,
            // then refresh the full sorted leaderboard from SQLite
            const cardCount = coffeeGrid.querySelector(`.coffee-card[data-id="${data.id}"] .vote-count`);
            if (cardCount) {
                cardCount.textContent = String(data.votes);
            }
            await fetchItems();
            showStatus(`Voted for ${data.name}! Saved total: ${data.votes}`, "success");
        } catch (error) {
            showStatus("Unable to reach the server. Please check if Flask is running.", "error");
        }
    });
}

document.addEventListener("DOMContentLoaded", async () => {
    try {
        await fetchItems();
    } catch (error) {
        coffeeGrid.innerHTML = `<div class="loading-state">Could not load coffee items from the server.</div>`;
        showStatus("Failed to load coffee items from the server.", "error");
    }
});
