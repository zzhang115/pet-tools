import { themeForSpecies } from "./birthday-themes.mjs";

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

function classicArtwork(ctx, data, picture, crop) {
  const palette = themes[data.theme];
  const paper = ctx.createRadialGradient(440, 405, 75, 480, 590, 815);
  paper.addColorStop(0, palette.paper);
  paper.addColorStop(.58, palette.paper);
  paper.addColorStop(1, palette.edge);
  ctx.fillStyle = paper;
  ctx.fillRect(0, 0, 960, 1200);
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
}


const serif = '"DM Serif Display", Georgia, serif';
const sans = '"DM Sans", system-ui, sans-serif';
const mono = '"Courier New", monospace';

function fill(ctx, color, x = 0, y = 0, width = 960, height = 1200) {
  ctx.fillStyle = color;
  ctx.fillRect(x, y, width, height);
}

function oval(ctx, x, y, rx, ry, color) {
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  ctx.fillStyle = color;
  ctx.fill();
}

function line(ctx, x, y, endX, endY, color, width) {
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.lineTo(endX, endY);
  ctx.stroke();
}

function lettering(ctx, value, x, y, {
  size, color, family = sans, style = "600", align = "center", max = 800,
}) {
  if (!value) return;
  ctx.fillStyle = color;
  ctx.textAlign = align;
  ctx.font = `${style} ${size}px ${family}`;
  const width = ctx.measureText(value).width;
  if (width > max) ctx.font = `${style} ${Math.max(26, size * max / width)}px ${family}`;
  ctx.fillText(value, x, y, max);
}

function heading(ctx, data, { color, x = 480, top = 140, bottom = 261, max = 800,
  family = serif, nameStyle = "400", greetingSize = 44, nameSize = 122, align = "center",
}) {
  lettering(ctx, data.greeting, x, top, { size: greetingSize, color, style: "600", max, align });
  lettering(ctx, data.name, x, bottom, { size: nameSize, color, family, style: nameStyle, max, align });
}

function framePath(ctx, x, y, w, h, shape) {
  if (shape === "oval") {
    ctx.beginPath();
    ctx.ellipse(x+w/2, y+h/2, w/2, h/2, 0, 0, Math.PI * 2);
  } else {
    const arch = shape === "arch" ? [w/2, w/2, 24, 24] : 12;
    roundRect(ctx, x, y, w, h, arch);
  }
}

function portrait(ctx, data, picture, crop, {
  x, y, w, h, border, background, ink = border, shape = "rectangle", tilt = 0,
  matte = 14, shadow = "#37262d33", print = false,
}) {
  ctx.save();
  ctx.translate(x + w/2, y + h/2);
  ctx.rotate(tilt);
  ctx.translate(-w/2, -h/2);
  ctx.shadowColor = shadow;
  ctx.shadowBlur = 25;
  ctx.shadowOffsetY = 15;
  framePath(ctx, -matte, -matte, w + matte*2, h + matte*2, shape);
  ctx.fillStyle = border;
  ctx.fill();
  ctx.shadowBlur = 0;
  ctx.shadowOffsetY = 0;
  framePath(ctx, 0, 0, w, h, shape);
  ctx.clip();
  fill(ctx, background, 0, 0, w, h);
  if (picture) {
    if (print) ctx.filter = "grayscale(1) sepia(.18)";
    drawCover(ctx, picture, crop, 0, 0, w, h);
    ctx.filter = "none";
  } else {
    ctx.save();
    ctx.translate(w * .35, h * .46);
    star(ctx, 0, 0, w * .045, ink);
    star(ctx, w * .32, -h * .12, w * .075, ink);
    star(ctx, w * .16, h * .17, w * .035, ink);
    ctx.restore();
    lettering(ctx, data.occasion === "gotcha" ? "Together since" : "With love", w/2, h*.72,
      { size: Math.min(34, w*.06), color: ink, family: serif, style: "italic", max: w*.70 });
  }
  ctx.restore();
}

function confetti(ctx, data, picture, crop) {
  fill(ctx, "#fff1bd");
  oval(ctx, 877, 98, 285, 220, "#fad269");
  oval(ctx, 45, 1080, 278, 345, "#f7a4aa");
  const colors = ["#ff946e", "#ec5b77", "#61a6a1", "#f4bf4c", "#6057a1"];
  marks.forEach(([x, y, r], i) => {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(i * 1.31);
    roundRect(ctx, -r, -4, 2*r + 5, 8, 3, colors[i % colors.length]);
    ctx.restore();
  });
  heading(ctx, data, { color: "#3f275b", x: 90, align: "left", top: 130, bottom: 275,
    family: sans, nameStyle: "800", nameSize: 136, max: 780 });
  portrait(ctx, data, picture, crop, { x: 100, y: 343, w: 752, h: 634, border: "#fffdf5",
    background: "#f9c77e", ink: "#743952", tilt: .035, matte: 20 });
  roundRect(ctx, 294, 1053, 372, 67, 33, "#3f275b");
  lettering(ctx, data.dateText || "Let’s celebrate", 480, 1097, { size: 29, color: "#fff6dd" });
}

function starlight(ctx, data, picture, crop) {
  const sky = ctx.createRadialGradient(488, 615, 120, 480, 585, 755);
  sky.addColorStop(0, "#394873");
  sky.addColorStop(1, "#161e3c");
  fill(ctx, sky);
  for (let i = 0; i < 57; i++) {
    const x = 35 + (i * 311 % 893);
    const y = 30 + (i * 197 % 1133);
    star(ctx, x, y, i % 6 === 0 ? 12 : 4, i % 3 === 0 ? "#d6a65f" : "#eee1b3");
  }
  oval(ctx, 479, 93, 26, 26, "#ebd69d");
  oval(ctx, 492, 84, 22, 22, "#1e2849");
  heading(ctx, data, { color: "#fff3d1", top: 177, bottom: 291, nameStyle: "italic" });
  portrait(ctx, data, picture, crop, { x: 173, y: 358, w: 614, h: 640, border: "#debe74",
    background: "#354564", ink: "#f4e0a8", shape: "arch", matte: 9 });
  line(ctx, 333, 1063, 627, 1063, "#bd9f60", 2);
  lettering(ctx, data.dateText, 480, 1116, { size: 31, color: "#f5e0ac" });
}

function postcard(ctx, data, picture, crop) {
  fill(ctx, "#f9e9d4");
  roundRect(ctx, 44, 44, 872, 1112, 16, "#fff5e2");
  ctx.save();
  roundRect(ctx, 28, 28, 904, 1144, 19);
  ctx.clip();
  ctx.beginPath();
  ctx.rect(0, 0, 960, 1200);
  ctx.rect(58, 58, 844, 1084);
  ctx.clip("evenodd");
  for (let i = -15; i < 28; i++) {
    line(ctx, i * 76, 0, i * 76 + 1200, 1200, i % 2 ? "#ac5850" : "#4d7890", 27);
  }
  ctx.restore();
  heading(ctx, data, { color: "#5e3d32", x: 104, align: "left", top: 158, bottom: 276,
    greetingSize: 42, nameSize: 116, max: 740 });
  portrait(ctx, data, picture, crop, { x: 109, y: 357, w: 742, h: 589, border: "#fffcf3",
    background: "#dab997", ink: "#744b3f", tilt: -.053, matte: 21 });
  ctx.strokeStyle = "#b16c5d";
  ctx.lineWidth = 3;
  for (const radius of [43, 35]) {
    ctx.beginPath();
    ctx.arc(785, 1020, radius, 0, Math.PI * 2);
    ctx.stroke();
  }
  star(ctx, 785, 1020, 17, "#b16c5d");
  line(ctx, 115, 1037, 681, 1037, "#ddad98", 2);
  lettering(ctx, data.dateText, 116, 1090, { size: 33, color: "#64473c", family: mono, align: "left" });
}

function sprig(ctx, x, y, angle, color) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  line(ctx, 0, 8, 0, -166, color, 3);
  for (let i = 0; i < 6; i++) {
    ctx.save();
    ctx.translate(0, -i*26);
    ctx.rotate(i % 2 ? .66 : -.66);
    oval(ctx, 0, -25, 9, 25, color);
    ctx.restore();
  }
  ctx.restore();
}

function botanical(ctx, data, picture, crop) {
  fill(ctx, "#e8ecdc");
  roundRect(ctx, 49, 49, 862, 1102, 22, "#f7f6e8");
  ctx.strokeStyle = "#809565";
  ctx.lineWidth = 2;
  ctx.stroke();
  for (const [x, angle] of [[104, -.39], [856, .39]]) {
    sprig(ctx, x, 1062, angle, "#788b61");
    sprig(ctx, x, 1060, angle * -1.8, "#a6b195");
  }
  portrait(ctx, data, picture, crop, { x: 209, y: 119, w: 542, h: 685, border: "#97a17b",
    background: "#d8e0c9", ink: "#456048", shape: "arch", matte: 9 });
  heading(ctx, data, { color: "#36513d", top: 892, bottom: 1021, nameStyle: "italic", max: 560 });
  lettering(ctx, data.dateText, 480, 1097, { size: 27, color: "#4c5d46" });
}

function cloud(ctx, x, y, size, color) {
  oval(ctx, x, y, size, size*.25, color);
  oval(ctx, x-size*.36, y-size*.21, size*.39, size*.28, color);
  oval(ctx, x+size*.28, y-size*.18, size*.43, size*.30, color);
}

function storybook(ctx, data, picture, crop) {
  const sky = ctx.createLinearGradient(0, 0, 0, 1200);
  sky.addColorStop(0, "#e1e1f9");
  sky.addColorStop(1, "#f9e8df");
  fill(ctx, sky);
  cloud(ctx, 101, 321, 112, "#faf3f3");
  cloud(ctx, 862, 372, 152, "#f9f1ee");
  cloud(ctx, 67, 984, 134, "#f7f0ff");
  cloud(ctx, 857, 1027, 151, "#f8efff");
  for (const [x, y, r] of marks) star(ctx, x, y, r, "#c39766");
  heading(ctx, data, { color: "#484061", top: 147, bottom: 296, nameStyle: "italic",
    nameSize: 154, max: 770 });
  portrait(ctx, data, picture, crop, { x: 139, y: 361, w: 682, h: 653, border: "#fffbef",
    background: "#ccb7dd", ink: "#554369", shape: "oval", matte: 17 });
  lettering(ctx, data.dateText, 480, 1118, { size: 30, color: "#4f4265", family: serif, style: "italic" });
}

function gazette(ctx, data, picture, crop) {
  fill(ctx, "#f4ebda");
  for (const y of [71, 194, 288, 1055, 1132]) line(ctx, 68, y, 892, y, "#2e2b25", y === 71 ? 6 : 2);
  lettering(ctx, data.greeting, 480, 165, { size: 90, color: "#27251e", family: serif, style: "400" });
  lettering(ctx, data.name.toUpperCase(), 480, 255, { size: 57, color: "#3f3930", family: mono, style: "700", max: 803 });
  portrait(ctx, data, picture, crop, { x: 78, y: 325, w: 804, h: 685, border: "#353128",
    background: "#d3c6ac", ink: "#3f3930", matte: 5, shadow: "transparent", print: true });
  lettering(ctx, data.dateText, 480, 1107, { size: 31, color: "#3f3930", family: mono });
}

function film(ctx, data, picture, crop) {
  fill(ctx, "#242627");
  for (let row = 0; row < 12; row++) {
    roundRect(ctx, 31, 40 + row*100, 53, 44, 7, "#9b8e79");
    roundRect(ctx, 876, 40 + row*100, 53, 44, 7, "#9b8e79");
  }
  portrait(ctx, data, picture, crop, { x: 126, y: 100, w: 708, h: 692, border: "#e6dcca",
    background: "#554a46", ink: "#f0e5ce", matte: 7, shadow: "transparent" });
  line(ctx, 126, 835, 834, 835, "#8a8173", 2);
  heading(ctx, data, { color: "#faf0de", top: 911, bottom: 1037, nameStyle: "italic", max: 700 });
  lettering(ctx, data.dateText, 480, 1124, { size: 30, color: "#ded0b9", family: mono });
}

function waves(ctx, y, color, amplitude) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(0, y);
  for (let x = 0; x < 960; x += 160) ctx.quadraticCurveTo(x + 80, y - amplitude, x + 160, y);
  ctx.lineTo(960, 1200);
  ctx.lineTo(0, 1200);
  ctx.fill();
}

function beach(ctx, data, picture, crop) {
  fill(ctx, "#fff1d3");
  oval(ctx, 815, 133, 93, 93, "#f6b66a");
  waves(ctx, 825, "#acd7d4", 75);
  waves(ctx, 905, "#70b2bb", 55);
  waves(ctx, 985, "#c7e3dd", 53);
  heading(ctx, data, { color: "#225763", x: 83, align: "left", top: 125, bottom: 257,
    max: 703, nameSize: 129, nameStyle: "italic" });
  portrait(ctx, data, picture, crop, { x: 97, y: 340, w: 766, h: 594, border: "#fffefa",
    background: "#edc28b", ink: "#225763", tilt: .03, matte: 20 });
  lettering(ctx, data.dateText, 480, 1096, { size: 33, color: "#244956" });
}

function picnic(ctx, data, picture, crop) {
  fill(ctx, "#fff2e9");
  for (let i = 0; i < 1200; i += 96) {
    fill(ctx, "#e864763d", i, 0, 48, 1200);
    fill(ctx, "#e864763d", 0, i, 960, 48);
  }
  roundRect(ctx, 78, 84, 804, 1032, 47, "#fff9ed");
  ctx.strokeStyle = "#b34f5e";
  ctx.lineWidth = 2;
  ctx.stroke();
  heading(ctx, data, { color: "#82293c", top: 190, bottom: 325, nameStyle: "italic", max: 695 });
  portrait(ctx, data, picture, crop, { x: 188, y: 407, w: 584, h: 549, border: "#f1aab1",
    background: "#f7c6c0", ink: "#82293c", shape: "oval", matte: 12 });
  lettering(ctx, data.dateText, 480, 1049, { size: 30, color: "#82293c", family: serif, style: "italic" });
}

function retro(ctx, data, picture, crop) {
  fill(ctx, "#fae4bf");
  ctx.lineWidth = 35;
  ["#bf543f", "#e4a553", "#747d59"].forEach((color, i) => {
    ctx.beginPath();
    ctx.arc(480, 736, 414-i*38, Math.PI, Math.PI*2);
    ctx.strokeStyle = color;
    ctx.stroke();
  });
  roundRect(ctx, 42, 910, 876, 240, 56, "#bc573d");
  heading(ctx, data, { color: "#713527", top: 125, bottom: 252, family: sans, nameStyle: "800" });
  portrait(ctx, data, picture, crop, { x: 186, y: 471, w: 588, h: 538, border: "#fff4d9",
    background: "#d2ab78", ink: "#713527", shape: "oval", matte: 16 });
  lettering(ctx, data.dateText, 480, 1091, { size: 31, color: "#fff6df" });
}

function gallery(ctx, data, picture, crop) {
  fill(ctx, "#f6f4ef");
  portrait(ctx, data, picture, crop, { x: 95, y: 92, w: 770, h: 704, border: "#f6f4ef",
    background: "#dbd4c7", ink: "#564d3c", matte: 0, shadow: "transparent" });
  heading(ctx, data, { color: "#2c3028", x: 95, align: "left", top: 887, bottom: 1018,
    greetingSize: 35, nameSize: 130, max: 770 });
  line(ctx, 95, 1068, 865, 1068, "#96948a", 2);
  lettering(ctx, data.dateText, 95, 1120, { size: 30, color: "#55594c", align: "left" });
}

function snow(ctx, data, picture, crop) {
  const ice = ctx.createLinearGradient(0, 0, 0, 1200);
  ice.addColorStop(0, "#e6f3f5");
  ice.addColorStop(1, "#adc9d7");
  fill(ctx, ice);
  for (const [x, y, r] of marks) {
    for (let n = 0; n < 3; n++) {
      const angle = Math.PI*n/3;
      line(ctx, x-r*Math.cos(angle), y-r*Math.sin(angle), x+r*Math.cos(angle), y+r*Math.sin(angle), "#fff", 2.5);
    }
  }
  heading(ctx, data, { color: "#28516a", top: 135, bottom: 264, nameStyle: "italic" });
  oval(ctx, 480, 888, 308, 89, "#719ab0");
  roundRect(ctx, 230, 879, 500, 188, 38, "#355771");
  portrait(ctx, data, picture, crop, { x: 166, y: 330, w: 628, h: 613, border: "#eaf9ff",
    background: "#b7d4e0", ink: "#28516a", shape: "oval", matte: 13 });
  lettering(ctx, data.dateText, 480, 1012, { size: 31, color: "#eaf6fb" });
}

const artworks = {
  confetti, starlight, postcard, botanical, storybook, gazette, film, beach, picnic, retro, gallery, snow,
};

export function drawBirthdayCard(canvas, data, picture, crop) {
  const context = canvas.getContext("2d");
  if (!context) return;
  const theme = data.theme || themeForSpecies(data.species);
  const greeting = data.occasion === "gotcha" ? "Happy Gotcha Day" : "Happy Birthday";
  const dateText = dateLabel(data.date);
  context.save();
  context.scale(canvas.width / 960, canvas.height / 1200);
  if (Object.hasOwn(artworks, theme)) {
    artworks[theme](context, { ...data, greeting, dateText }, picture, crop);
  } else {
    const classic = Object.hasOwn(themes, theme) ? theme : themeForSpecies(data.species);
    classicArtwork(context, { ...data, theme: classic }, picture, crop);
  }
  context.restore();
  canvas.dataset.design = theme;
  canvas.setAttribute("aria-label", `${greeting}, ${data.name}${dateText ? ", " + dateText : ""}`);
}
