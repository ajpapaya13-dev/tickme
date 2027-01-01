let chores = [];

function renderChores() {
  const list = document.getElementById("choreList");
  const progress = document.getElementById("progress");

  list.innerHTML = "";

  chores.forEach((chore, index) => {
    const li = document.createElement("li");

    const checkbox = document.createElement("input");
    checkbox.type = "checkbox";
    checkbox.checked = chore.completed;

    checkbox.addEventListener("change", () => {
      chores[index].completed = checkbox.checked;
      renderChores();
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

function addChore() {
  const input = document.getElementById("choreInput");
  const title = input.value.trim();

  if (!title) return;

  chores.push({
    title: title,
    completed: false
  });

  input.value = "";
  renderChores();
}
