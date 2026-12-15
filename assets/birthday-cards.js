(() => {
  const byId = id => document.getElementById(id);
  const createForm = byId("create-form");
  const designForm = byId("design-form");
  const draftCanvas = byId("draft-card");
  const publishedCanvas = byId("published-card");
  const maxPhotoLength = 240_000;
  const themes = {
    garden: { paper: "#fffbeb", edge: "#eee7cd", ink: "#294730", foil: "#b18444", accent: "#a8b993", ribbon: "#476648", dots: ["#dbb56b", "#708c62", "#e3a68c"] },
    lavender: { paper: "#fff8fb", edge: "#ead7ec", ink: "#542d56", foil: "#ad7189", accent: "#c2a5d0", ribbon: "#694566", dots: ["#b18dbe", "#db9ba9", "#d4ad69"] },
    candlelight: { paper: "#fff5e0", edge: "#f2d6b2", ink: "#713b29", foil: "#bc834e", accent: "#dc987c", ribbon: "#8d4938", dots: ["#c7805d", "#d3ab55", "#a46c8c"] },
  };
  const marks = [
    [74, 150, 12], [149, 85, 5], [214, 277, 15], [97, 300, 4], [826, 116, 8],
    [873, 272, 15], [773, 248, 6], [865, 420, 8], [73, 435, 9], [65, 643, 5],
    [888, 580, 5], [876, 792, 12], [86, 826, 13], [72, 955, 6], [891, 982, 7],
    [131, 1064, 10], [218, 1134, 4], [798, 1062, 10], [844, 1140, 5],
  ];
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

  function themeFor(species) {
    return species === "dog" ? "garden" : "lavender";
  }

  function dateLabel(date) {
    if (!date) return "";
    return new Intl.DateTimeFormat("en-US", { dateStyle: "long", timeZone: "UTC" })
      .format(new Date(`${date}T12:00:00Z`));
  }

  function roundRect(ctx, x, y, w, h, radius, color) {
    ctx.beginPath();
    ctx.roundRect(x, y, w, h, radius);
    if (color) {
      ctx.fillStyle = color;
      ctx.fill();
    }
  }

  function star(ctx, x, y, r, color) {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(x, y-r);
    ctx.quadraticCurveTo(x+2, y-2, x+r, y);
    ctx.quadraticCurveTo(x+2, y+2, x, y+r);
    ctx.quadraticCurveTo(x-2, y+2, x-r, y);
    ctx.quadraticCurveTo(x-2, y-2, x, y-r);
    ctx.fill();
  }

  function drawCover(ctx, picture, crop, x, y, w, h) {
    const [left, top, sourceWidth, sourceHeight] = crop || [0, 0, picture.naturalWidth, picture.naturalHeight];
    const scale = Math.max(w / sourceWidth, h / sourceHeight);
    const visibleWidth = w / scale;
    const visibleHeight = h / scale;
    ctx.drawImage(picture, left + (sourceWidth - visibleWidth) / 2, top + (sourceHeight - visibleHeight) / 2,
      visibleWidth, visibleHeight, x, y, w, h);
  }

  function writeName(ctx, name) {
    let size = 132;
    do {
      ctx.font = `${size}px "DM Serif Display", Georgia, serif`;
      if (ctx.measureText(name).width <= 780) break;
      size -= 4;
    } while (size > 32);
    ctx.fillText(name, 480, 262, 780);
  }

  function gift(ctx, palette) {
    const gradient = ctx.createLinearGradient(0, 393, 0, 931);
    gradient.addColorStop(0, palette.edge);
    gradient.addColorStop(1, palette.accent);
    ctx.fillStyle = gradient;
    ctx.fillRect(117, 350, 726, 662);
    ctx.beginPath();
    ctx.ellipse(476, 851, 215, 39, 0, 0, Math.PI * 2);
    ctx.fillStyle = "#39253017";
    ctx.fill();
    roundRect(ctx, 291, 620, 378, 214, 18, palette.paper);
    ctx.fillStyle = palette.ribbon;
    ctx.fillRect(454, 617, 52, 218);
    roundRect(ctx, 268, 562, 424, 91, 16, palette.ribbon);
    ctx.strokeStyle = palette.ribbon;
    ctx.lineWidth = 18;
    ctx.beginPath();
    ctx.moveTo(480, 570);
    ctx.bezierCurveTo(290, 548, 341, 392, 480, 570);
    ctx.bezierCurveTo(620, 392, 675, 548, 480, 570);
    ctx.stroke();
  }

  function drawCard(canvas, data, picture, crop) {
    const ctx = canvas.getContext("2d");
    const palette = themes[data.theme] || themes[themeFor(data.species)];
    const paper = ctx.createRadialGradient(440, 405, 75, 480, 590, 815);
    paper.addColorStop(0, palette.paper);
    paper.addColorStop(.58, palette.paper);
    paper.addColorStop(1, palette.edge);
    ctx.fillStyle = paper;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.strokeStyle = palette.foil;
    ctx.lineWidth = 3;
    roundRect(ctx, 33, 33, 894, 1134, 28);
    ctx.stroke();
    ctx.globalAlpha = .44;
    ctx.lineWidth = 1.5;
    roundRect(ctx, 49, 49, 862, 1102, 21);
    ctx.stroke();
    ctx.globalAlpha = 1;
    marks.forEach(([x, y, r], i) => star(ctx, x, y, r, palette.dots[i % 3]));

    ctx.textAlign = "center";
    ctx.fillStyle = palette.ink;
    ctx.font = 'italic 52px "DM Serif Display", Georgia, serif';
    const greeting = data.occasion === "gotcha" ? "Happy Gotcha Day" : "Happy Birthday";
    ctx.fillText(greeting, 480, 139);
    writeName(ctx, data.name);

    ctx.save();
    ctx.translate(480, 678);
    ctx.rotate(-0.023);
    ctx.translate(-480, -678);
    ctx.shadowColor = "#402a3236";
    ctx.shadowBlur = 28;
    ctx.shadowOffsetY = 17;
    roundRect(ctx, 106, 327, 748, 680, 22, "#fffdf7");
    ctx.shadowBlur = 0;
    ctx.shadowOffsetY = 0;
    roundRect(ctx, 124, 345, 712, 644, 14, palette.edge);
    ctx.save();
    ctx.clip();
    if (picture) drawCover(ctx, picture, crop, 124, 345, 712, 644);
    else gift(ctx, palette);
    ctx.restore();
    ctx.restore();

    // Two paper tails and a silk knot sit over the portrait frame.
    ctx.save();
    ctx.translate(746, 347);
    ctx.rotate(-0.22);
    ctx.fillStyle = palette.ribbon;
    ctx.globalAlpha = .90;
    ctx.beginPath();
    ctx.moveTo(-18, 5); ctx.lineTo(-45, 102); ctx.lineTo(-16, 89); ctx.lineTo(-4, 111);
    ctx.lineTo(10, 17); ctx.lineTo(44, 96); ctx.lineTo(60, 69); ctx.lineTo(90, 78); ctx.lineTo(25, 0); ctx.fill();
    ctx.beginPath();
    ctx.moveTo(0, 8);
    ctx.bezierCurveTo(-103, 20, -109, -77, -19, -21);
    ctx.lineTo(0, 8);
    ctx.bezierCurveTo(100, 14, 84, -69, 20, -19);
    ctx.fill();
    roundRect(ctx, -17, -15, 34, 31, 10, palette.foil);
    ctx.restore();

    const date = dateLabel(data.date);
    if (date) {
      ctx.fillStyle = palette.ink;
      ctx.font = '600 29px "DM Sans", system-ui, sans-serif';
      ctx.fillText(date, 480, 1103);
    } else {
      star(ctx, 480, 1092, 14, palette.foil);
      star(ctx, 452, 1092, 6, palette.foil);
      star(ctx, 508, 1092, 6, palette.foil);
    }
    canvas.setAttribute("aria-label", `${greeting}, ${data.name}${date ? ", " + date : ""}`);
  }

  function paint(canvas, data, photo) {
    const pending = (async () => {
      await fonts;
      let picture;
      let crop;
      try {
        if (photo) picture = await photo;
        else if (data.sample) {
          sample ??= image("/images/pawsmartmate-hero.webp");
          picture = await sample;
          crop = data.species === "cat" ? [644, 228, 400, 445] : [153, 42, 510, 566];
        }
      } catch {
        picture = null;
      }
      if (pendingPaints.get(canvas) === pending) drawCard(canvas, data, picture, crop);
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
      designForm.elements.theme.value = board.theme || themeFor(board.species);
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

  createForm.elements.theme.value = themeFor(createForm.elements.species.value);
  createForm.elements.species.addEventListener("change", () => {
    createForm.elements.theme.value = themeFor(createForm.elements.species.value);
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
