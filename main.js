document.addEventListener('DOMContentLoaded', () => {
  const nameInput = document.getElementById('nameInput');
  const addButton = document.getElementById('addButton');
  const generateButton = document.getElementById('generateButton');
  const clearButton = document.getElementById('clearButton');
  const namesList = document.getElementById('namesList');
  const pairingsContainer = document.getElementById('pairings');
  const alertPlaceholder = document.getElementById('alertPlaceholder');

  let names = [];

  function showAlert(message, type = 'danger', timeout = 3000) {
    alertPlaceholder.innerHTML = `
      <div class="alert alert-${type} alert-dismissible fade show" role="alert">
        ${message}
      </div>`;
    setTimeout(() => alertPlaceholder.innerHTML = '', timeout);
  }

  function renderNames() {
    namesList.innerHTML = '';
    names.forEach((n, idx) => {
      const li = document.createElement('li');
      li.className = 'list-group-item';
      li.innerHTML = `<span class="name-badge">${escapeHtml(n)}</span>
                      <div>
                        <button class="btn btn-sm btn-outline-danger me-1" data-remove="${idx}">Suppr</button>
                      </div>`;
      namesList.appendChild(li);
    });
    // attach remove handlers
    namesList.querySelectorAll('button[data-remove]').forEach(btn => {
      btn.addEventListener('click', (e) => {
        const idx = Number(btn.getAttribute('data-remove'));
        names.splice(idx, 1);
        renderNames();
      });
    });
  }

  function escapeHtml(s) {
    return String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  }

  addButton.addEventListener('click', () => {
    const v = nameInput.value.trim();
    if (!v) { showAlert('Le nom est vide.'); return; }
    if (names.includes(v)) { showAlert('Nom déjà ajouté.', 'warning'); return; }
    names.push(v);
    nameInput.value = '';
    renderNames();
  });

  nameInput.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') addButton.click();
  });

  clearButton.addEventListener('click', () => {
    if (!names.length) return;
    if (!confirm('Tout supprimer ?')) return;
    names = [];
    renderNames();
    pairingsContainer.innerHTML = '';
  });

  generateButton.addEventListener('click', () => {
    if (names.length === 0) { showAlert('Ajoute au moins une personne.'); return; }
    const rounds = roundRobin(names);
    renderPairings(rounds);
  });

  /**
   * Génère un planning round-robin.
   * players : array d'identifiants (strings, nombres, objets). Exemple: ['A','B','C']
   * Retour : tableau de rounds ; chaque round est un tableau de matches [ [p1,p2], [p3,p4], ... ]
   * Si une personne est en pause, elle apparaîtra dans un match [player, null].
   */
  function roundRobin(players) {
    // clone pour ne pas modifier l'original
    const list = players.slice();
    const n = list.length;
    const hasBye = (n % 2 === 1); // si impair, il y aura des pauses (bye)
    // si impair, on ajoute un null qui représentera la pause dans les rounds
    if (hasBye) list.push("Pause");

    const m = list.length;            // m est pair
    const roundsCount = m - 1;        // nombre de tours
    const half = m / 2;
    const rounds = [];

    // on utilise la méthode "fixer le 1er" + rotation sur le reste
    for (let r = 0; r < roundsCount; r++) {
      const matches = [];
      for (let i = 0; i < half; i++) {
        const a = list[i];
        const b = list[m - 1 - i];
        matches.push([a, b]); // a peut être null (pause), b peut être null
      }
      rounds.push(matches);

      // rotation (garder list[0] fixe)
      // prendre le segment 1..end, le faire tourner d'un cran vers la droite
      const fixed = list[0];
      const rotating = list.slice(1);
      // rotation: dernier élément de rotating devient premier
      rotating.unshift(rotating.pop());
      // reconstruire list
      list[0] = fixed;
      for (let i = 0; i < rotating.length; i++) list[i + 1] = rotating[i];
    }

    return rounds;
  }

  function renderPairings(rounds) {
    pairingsContainer.innerHTML = '';
    rounds.forEach((round, idx) => {
      const card = document.createElement('div');
      card.className = 'card pairing-card p-3';
      const title = document.createElement('h5');
      title.className = 'card-title';
      title.textContent = `Tour ${idx + 1}`;
      card.appendChild(title);

      const list = document.createElement('div');
      list.className = 'mt-2';
      round.forEach(pair => {
        const item = document.createElement('div');
        item.className = 'pairing-item';
        item.innerHTML = `<div>${escapeHtml(pair[0])}</div><div class="small-muted">↔</div><div>${escapeHtml(pair[1])}</div>`;
        list.appendChild(item);
      });
      card.appendChild(list);
      pairingsContainer.appendChild(card);
    });
    // scroll to pairings
    pairingsContainer.scrollIntoView({ behavior: 'smooth' });
  }

  // initial render (optional example)
  renderNames();
});
// ...existing code...