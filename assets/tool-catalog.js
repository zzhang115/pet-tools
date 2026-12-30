function revealLinkedTool() {
  const target = document.getElementById(location.hash.slice(1));
  const group = target?.closest('details.tool-group');
  if (!group || group.open) return;

  group.open = true;
  target.scrollIntoView();
}

window.addEventListener('hashchange', revealLinkedTool);
revealLinkedTool();
