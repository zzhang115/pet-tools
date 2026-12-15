import { drawBirthdayCard } from "./birthday-art.mjs";
import { birthdayThemes, themeForSpecies } from "./birthday-themes.mjs";

(() => {
  const byId = id => document.getElementById(id);
  const createForm = byId("create-form");
  const designForm = byId("design-form");
  const draftCanvas = byId("draft-card");
  const publishedCanvas = byId("published-card");
  const maxPhotoLength = 240_000;
  const fonts = Promise.allSettled([
    document.fonts.load('100px "DM Serif Display"'),
    document.fonts.load('italic 52px "DM Serif Display"'),
    document.fonts.load('600 25px "DM Sans"'),
  ]);
  const draft = { photo: undefined };
  const edit = { photo: undefined };
  let board;
  let boardDesignKey;
  let previewSource;
  let saving;
  let showStatus;
  let sample;
  const pendingPaints = new WeakMap();

  function image(src) {
    return new Promise((resolve, reject) => {
      const picture = new Image();
      picture.onload = () => resolve(picture);
      picture.onerror = () => reject(new Error("The photo could not be opened."));
      picture.src = src;
    });
  }

  function samplePicture() {
    sample ??= image("/images/pawsmartmate-hero.webp").catch(() => null);
    return sample;
  }

  function sampleCrop(species) {
    return species === "cat" ? [644, 228, 400, 445] : [153, 42, 510, 566];
  }

  function makeGallery(form) {
    const fieldset = form.querySelector(".theme-picker");
    const rail = document.createElement("div");
    rail.className = "theme-options";
    rail.id = `${form.id}-designs`;
    const controls = document.createElement("div");
    controls.className = "theme-controls";

    function control(label, className, accessibleLabel) {
      const button = document.createElement("button");
      button.type = "button";
      button.className = className;
      button.textContent = label;
      if (accessibleLabel) button.setAttribute("aria-label", accessibleLabel);
      button.setAttribute("aria-controls", rail.id);
      controls.append(button);
      return button;
    }

    const expand = control(`Show all ${birthdayThemes.length} designs`, "theme-expand");
    expand.setAttribute("aria-expanded", "false");
    const prev = control("‹", "theme-arrow", "Previous designs");
    const next = control("›", "theme-arrow", "Next designs");
    const thumbnails = birthdayThemes.map(({ id, label }) => {
      const option = document.createElement("label");
      option.className = "theme-option";
      const input = document.createElement("input");
      input.type = "radio";
      input.name = "theme";
      input.value = id;
      const chip = document.createElement("span");
      chip.className = "theme-chip";
      chip.dataset.theme = id;
      const canvas = document.createElement("canvas");
      canvas.width = 192;
      canvas.height = 240;
      canvas.setAttribute("aria-hidden", "true");
      const title = document.createElement("span");
      title.textContent = label;
      chip.append(canvas, title);
      option.append(input, chip);
      rail.append(option);
      input.addEventListener("focus", () => bringIntoView(option));
      return { id, canvas };
    });
    fieldset.append(controls, rail);

    function bringIntoView(option) {
      if (!option || rail.hasAttribute("data-expanded")) return;
      const left = option.offsetLeft;
      const right = left + option.offsetWidth;
      if (left < rail.scrollLeft) rail.scrollLeft = left;
      else if (right > rail.scrollLeft + rail.clientWidth) rail.scrollLeft = right - rail.clientWidth;
    }

    function updateArrows() {
      const limit = rail.scrollWidth - rail.clientWidth;
      prev.disabled = rail.scrollLeft < 2;
      next.disabled = rail.scrollLeft >= limit - 2;
    }

    function move(direction) {
      rail.scrollBy({ left: direction * Math.max(96, rail.clientWidth - 40), behavior: "smooth" });
    }

    prev.addEventListener("click", () => move(-1));
    next.addEventListener("click", () => move(1));
    rail.addEventListener("scroll", updateArrows, { passive: true });
    new ResizeObserver(updateArrows).observe(rail);
    expand.addEventListener("click", () => {
      const expanded = rail.toggleAttribute("data-expanded");
      expand.textContent = expanded ? "Show fewer designs" : `Show all ${birthdayThemes.length} designs`;
      expand.setAttribute("aria-expanded", String(expanded));
      prev.hidden = expanded;
      next.hidden = expanded;
      if (!expanded) revealSelected();
    });

    function revealSelected() {
      requestAnimationFrame(() => {
        bringIntoView(rail.querySelector("input:checked")?.parentElement);
        updateArrows();
      });
    }

    let lastSpecies;
    let lastPhoto;
    let paintVersion = 0;
    async function refresh(species, photo) {
      if (lastSpecies === species && lastPhoto === photo) return;
      lastSpecies = species;
      lastPhoto = photo;
      const current = ++paintVersion;
      const picture = await (photo || samplePicture());
      await fonts;
      if (current !== paintVersion) return;
      const data = { name: species === "cat" ? "Cleo" : "Biscuit", occasion: "birthday", species };
      for (const { id, canvas } of thumbnails) {
        drawBirthdayCard(canvas, { ...data, theme: id }, picture, photo ? undefined : sampleCrop(species));
      }
    }
    return { refresh, revealSelected };
  }

  const createGallery = makeGallery(createForm);
  const editGallery = makeGallery(designForm);

  function paint(canvas, data, photo) {
    const pending = (async () => {
      await fonts;
      let picture;
      let crop;
      try {
        if (photo) picture = await photo;
        else if (data.sample) {
          picture = await samplePicture();
          crop = sampleCrop(data.species);
        }
      } catch {
        picture = null;
      }
      if (pendingPaints.get(canvas) === pending) drawBirthdayCard(canvas, data, picture, crop);
    })();
    pendingPaints.set(canvas, pending);
    return pending;
  }

  async function compress(file) {
    if (!file.size || file.size > 25 * 1024 * 1024) throw new Error("Choose a photo up to 25 MB.");
    const url = URL.createObjectURL(file);
    try {
      const picture = await image(url);
      const canvas = document.createElement("canvas");
      const scale = Math.min(1, 1120 / Math.max(picture.naturalWidth, picture.naturalHeight));
      canvas.width = Math.max(1, Math.round(picture.naturalWidth * scale));
      canvas.height = Math.max(1, Math.round(picture.naturalHeight * scale));
      const context = canvas.getContext("2d", { alpha: false });
      context.fillStyle = "#fff8ee";
      context.fillRect(0, 0, canvas.width, canvas.height);
      context.drawImage(picture, 0, 0, canvas.width, canvas.height);
      for (const quality of [.85, .73, .60, .46, .33]) {
        const src = canvas.toDataURL("image/jpeg", quality);
        const encoded = src.slice(src.indexOf(",") + 1);
        if (encoded && encoded.length <= maxPhotoLength) {
          return { encoded, preview: image(src), name: file.name };
        }
      }
      throw new Error("This photo is too large to fit on the card.");
    } finally {
      URL.revokeObjectURL(url);
    }
  }

  function preparePicker(prefix, state, render) {
    const input = byId(`${prefix}-photo`);
    const caption = byId(`${prefix}-photo-name`);
    const clear = byId(`${prefix}-clear`);
    const error = byId(`${prefix}-photo-error`);
    function refresh(hasPhoto) {
      caption.textContent = state.photo?.name || (state.photo === undefined && hasPhoto ? "Current shared photo" : "JPG, PNG or WebP");
      clear.hidden = !(state.photo || (state.photo === undefined && hasPhoto));
    }
    input.addEventListener("change", async () => {
      const file = input.files[0];
      if (!file) return;
      error.hidden = true;
      caption.textContent = "Preparing photo…";
      const job = compress(file);
      state.pending = job;
      try {
        const photo = await job;
        if (state.pending !== job) return;
        state.photo = photo;
      } catch (reason) {
        if (state.pending !== job) return;
        error.textContent = reason.message + " Try a JPG, PNG or WebP photo.";
        error.hidden = false;
      } finally {
        if (state.pending === job) {
          state.pending = null;
          input.value = "";
          render();
        }
      }
    });
    clear.addEventListener("click", () => {
      state.pending = null;
      state.photo = null;
      input.value = "";
      error.hidden = true;
      render();
    });
    return refresh;
  }

  const refreshDraft = preparePicker("create", draft, paintDraft);
  const refreshEdit = preparePicker("edit", edit, paintPublished);
  function paintDraft() {
    const { name, date, occasion, species, theme } = createForm.elements;
    const animal = species.value;
    const petName = name.value.trim();
    refreshDraft(false);
    createGallery.refresh(animal, draft.photo?.preview);
    return paint(draftCanvas, {
      name: petName || ({ dog: "Biscuit", cat: "Cleo" })[animal] || "Pepper",
      date: date.value, occasion: occasion.value, species: animal, theme: theme.value,
      sample: !petName && draft.photo === undefined,
    }, draft.photo?.preview);
  }

  function paintPublished() {
    if (!board) return;
    const photo = edit.photo === undefined ? previewSource : edit.photo?.preview;
    refreshEdit(!!board.photoVersion);
    if (board.owner && byId("design-panel").open) editGallery.refresh(board.species, photo);
    return paint(publishedCanvas, {
      ...board,
      theme: board.owner ? designForm.elements.theme.value : board.theme,
    }, photo);
  }

  async function photoPayload(state) {
    const photo = state.pending ? await state.pending : state.photo;
    return photo === undefined ? undefined : photo?.encoded || null;
  }

  function render(boardData) {
    board = boardData;
    byId("design-panel").hidden = !board.owner;
    if (board.species === "dog" || board.species === "cat") {
      document.querySelector(".board-next a").href = `/${board.species}-birthday-card/`;
    }
    const key = [board.id, board.theme, board.photoVersion, board.owner].join("/");
    if (key !== boardDesignKey) {
      boardDesignKey = key;
      edit.photo = undefined;
      edit.pending = null;
      designForm.elements.theme.value = board.theme || themeForSpecies(board.species);
      const query = new URLSearchParams({ board: board.id, photo: board.photoVersion });
      previewSource = board.photoVersion ? image(`/api/pet-boards?${query}`).catch(() => null) : null;
    }
    paintPublished();
  }

  async function download() {
    await pendingPaints.get(publishedCanvas);
    const blob = await new Promise(resolve => publishedCanvas.toBlob(resolve, "image/png"));
    if (!blob) throw new Error("The card could not be downloaded. Please try again.");
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    const filename = board.name.replace(/[^\p{L}\p{N}-]+/gu, "-").replace(/^-|-$/g, "") || "pet";
    link.href = url;
    link.download = `${filename}-${board.occasion === "gotcha" ? "gotcha-day" : "birthday"}-card.png`;
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  createForm.elements.theme.value = themeForSpecies(createForm.elements.species.value);
  createGallery.revealSelected();
  byId("design-panel").addEventListener("toggle", () => {
    if (!byId("design-panel").open) return;
    paintPublished();
    editGallery.revealSelected();
  });
  createForm.elements.species.addEventListener("change", () => {
    createForm.elements.theme.value = themeForSpecies(createForm.elements.species.value);
    createGallery.revealSelected();
    paintDraft();
  });
  createForm.addEventListener("input", paintDraft);
  designForm.addEventListener("input", paintPublished);

  designForm.addEventListener("submit", async event => {
    event.preventDefault();
    const button = event.submitter;
    button.disabled = true;
    try {
      const photo = await photoPayload(edit);
      await saving({ action: "design", theme: designForm.elements.theme.value, photo });
      edit.photo = undefined;
      paintPublished();
      byId("design-panel").open = false;
      showStatus("Your shared card was updated.");
    } catch (error) {
      showStatus(error.message, true);
    } finally {
      button.disabled = false;
    }
  });
  byId("download-card").addEventListener("click", async event => {
    const button = event.currentTarget;
    button.disabled = true;
    try {
      await download();
    } catch (error) {
      showStatus(error.message, true);
    } finally {
      button.disabled = false;
    }
  });

  window.pawBirthdayCard = {
    start(onSave, onStatus) {
      saving = onSave;
      showStatus = onStatus;
    },
    render,
    paintDraft,
    async createFields() {
      return { photo: await photoPayload(draft) };
    },
  };
})();
