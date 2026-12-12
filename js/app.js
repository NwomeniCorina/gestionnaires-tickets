// ==========================================
// TICKETFLOW - GESTIONNAIRE DE DEMANDES
// ==========================================

// 1. Récupération des éléments HTML
const ticketForm = document.getElementById("ticket-form");
const ticketList = document.getElementById("ticket-list");
const searchInput = document.getElementById("search");
const filterButtons = document.querySelectorAll(".filter-btn");

// 2. Initialisation des données
let tickets = [];

let currentFilter = "Tous";
let searchTerm = "";

// Récupérer les données sauvegardées
try {
    const savedTickets = localStorage.getItem("ticketflow-data");
    tickets = savedTickets ? JSON.parse(savedTickets) : [];

    if (!Array.isArray(tickets)) {
        tickets = [];
    }
} catch (error) {
    console.error("Erreur de lecture des données :", error);
    tickets = [];
}

// 3. Sauvegarder les demandes
function saveTickets() {
    localStorage.setItem("ticketflow-data", JSON.stringify(tickets));
}

// 4. Sécuriser les textes avant affichage HTML
function escapeHTML(value) {
    return String(value).replace(/[&<>"']/g, character => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#039;"
    })[character]);
}

// 5. Mettre à jour les statistiques
function updateStatistics() {
    document.getElementById("total-tickets").textContent =
        tickets.length;

    document.getElementById("pending-tickets").textContent =
        tickets.filter(ticket => ticket.status === "En attente").length;

    document.getElementById("progress-tickets").textContent =
        tickets.filter(ticket => ticket.status === "En cours").length;

    document.getElementById("resolved-tickets").textContent =
        tickets.filter(ticket => ticket.status === "Résolu").length;
}

// 6. Définir les couleurs des priorités
function getPriorityStyle(priority) {
    const styles = {
        "Basse": "bg-slate-100 text-slate-700",
        "Moyenne": "bg-amber-100 text-amber-800",
        "Haute": "bg-red-100 text-red-700"
    };

    return styles[priority] || styles["Basse"];
}

// 7. Définir les couleurs des statuts
function getStatusStyle(status) {
    const styles = {
        "En attente": "bg-amber-100 text-amber-800",
        "En cours": "bg-blue-100 text-blue-800",
        "Résolu": "bg-green-100 text-green-800"
    };

    return styles[status] || styles["En attente"];
}

// 8. Afficher les demandes
function renderTickets() {

    // Filtrer les demandes selon le statut
    let filteredTickets = tickets.filter(ticket => {
        return currentFilter === "Tous" ||
            ticket.status === currentFilter;
    });

    // Effectuer la recherche
    filteredTickets = filteredTickets.filter(ticket => {
        const content = [
            ticket.title,
            ticket.category,
            ticket.priority,
            ticket.description
        ].join(" ").toLowerCase();

        return content.includes(searchTerm);
    });

    // Aucun résultat
    if (filteredTickets.length === 0) {
        ticketList.innerHTML = `
            <div class="text-center py-12">
                <i data-lucide="inbox"
                   class="w-12 h-12 mx-auto text-slate-300"></i>

                <p class="font-semibold text-slate-600 mt-3">
                    Aucune demande trouvée
                </p>

                <p class="text-sm text-slate-400 mt-1">
                    Essayez une autre recherche ou ajoutez une demande.
                </p>
            </div>
        `;

        lucide.createIcons();
        return;
    }

    // Création des cartes
    ticketList.innerHTML = filteredTickets.map(ticket => `
        <article class="border border-slate-200 rounded-xl p-5 hover:shadow-sm transition">

            <div class="flex flex-col sm:flex-row justify-between gap-3">

                <div class="flex-1 min-w-0">

                    <h4 class="font-bold text-slate-900 text-base break-words">
                        ${escapeHTML(ticket.title)}
                    </h4>

                    <p class="text-sm text-slate-500 mt-2 break-words">
                        ${escapeHTML(ticket.description)}
                    </p>

                </div>

                <button
                    type="button"
                    data-action="delete"
                    data-id="${escapeHTML(ticket.id)}"
                    aria-label="Supprimer cette demande"
                    class="text-red-500 hover:bg-red-50 rounded-lg p-2 self-start"
                >
                    <i data-lucide="trash-2" class="w-5 h-5"></i>
                </button>

            </div>

            <div class="flex flex-wrap items-center gap-2 mt-4">

                <span class="text-xs bg-slate-100 text-slate-700 px-3 py-1 rounded-full">
                    ${escapeHTML(ticket.category)}
                </span>

                <span class="text-xs px-3 py-1 rounded-full ${getPriorityStyle(ticket.priority)}">
                    Priorité : ${escapeHTML(ticket.priority)}
                </span>

                <span class="text-xs px-3 py-1 rounded-full ${getStatusStyle(ticket.status)}">
                    ${escapeHTML(ticket.status)}
                </span>

            </div>

            <div class="mt-4 pt-3 border-t border-slate-100 flex flex-col sm:flex-row sm:justify-between sm:items-center gap-2">

                <span class="text-xs text-slate-400">
                    Créée le ${escapeHTML(ticket.date)}
                </span>

                <select
                    data-action="status"
                    data-id="${escapeHTML(ticket.id)}"
                    aria-label="Modifier le statut"
                    class="text-sm border border-slate-300 rounded-lg p-2 bg-white"
                >
                    <option value="En attente"
                        ${ticket.status === "En attente" ? "selected" : ""}>
                        En attente
                    </option>

                    <option value="En cours"
                        ${ticket.status === "En cours" ? "selected" : ""}>
                        En cours
                    </option>

                    <option value="Résolu"
                        ${ticket.status === "Résolu" ? "selected" : ""}>
                        Résolu
                    </option>
                </select>

            </div>

        </article>
    `).join("");

    lucide.createIcons();
}

// 9. Ajouter une nouvelle demande
ticketForm.addEventListener("submit", function(event) {

    event.preventDefault();

    const title = document.getElementById("title").value.trim();
    const category = document.getElementById("category").value;
    const priority = document.getElementById("priority").value;
    const description = document.getElementById("description").value.trim();

    // Vérification des champs
    if (!title || !category || !priority || !description) {
        alert("Veuillez remplir tous les champs.");
        return;
    }

    // Création de la demande
    const newTicket = {
        id: crypto.randomUUID(),
        title: title,
        category: category,
        priority: priority,
        description: description,
        status: "En attente",
        date: new Date().toLocaleDateString("fr-FR")
    };

    // Ajout au tableau
    tickets.unshift(newTicket);

    // Sauvegarde
    saveTickets();

    // Réinitialisation du formulaire
    ticketForm.reset();

    // Affichage actualisé
    currentFilter = "Tous";
    filterButtons.forEach(button => {
        button.classList.toggle(
            "active",
            button.dataset.status === "Tous"
        );
    });

    searchInput.value = "";
    searchTerm = "";

    renderTickets();
    updateStatistics();
});

// 10. Recherche en temps réel
searchInput.addEventListener("input", function() {

    searchTerm = this.value.trim().toLowerCase();

    renderTickets();

});

// 11. Filtrage par statut
filterButtons.forEach(button => {

    button.addEventListener("click", function() {

        currentFilter = this.dataset.status;

        // Actualiser le bouton actif
        filterButtons.forEach(btn => {
            btn.classList.remove("active");
        });

        this.classList.add("active");

        renderTickets();

    });

});

// 12. Modifier le statut ou supprimer une demande
ticketList.addEventListener("click", function(event) {

    const deleteButton = event.target.closest(
        '[data-action="delete"]'
    );

    if (!deleteButton) return;

    const id = deleteButton.dataset.id;

    if (confirm("Voulez-vous vraiment supprimer cette demande ?")) {

        tickets = tickets.filter(ticket => ticket.id !== id);

        saveTickets();
        renderTickets();
        updateStatistics();
    }

});

// Gestion du changement de statut
ticketList.addEventListener("change", function(event) {

    if (event.target.dataset.action !== "status") return;

    const id = event.target.dataset.id;
    const newStatus = event.target.value;

    const ticket = tickets.find(ticket => ticket.id === id);

    if (ticket) {
        ticket.status = newStatus;

        saveTickets();
        renderTickets();
        updateStatistics();
    }

});

// 13. Initialisation de l'application
renderTickets();
updateStatistics();

console.log("TicketFlow est opérationnel !");