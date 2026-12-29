// SPDX-License-Identifier: MIT
function art() {
  const g = $("canvas").getContext("2d"),
    r = (x, y, w, h, c) => {
      g.fillStyle = c;
      g.fillRect(x, y, w, h);
    },
    ink = "#272044",
    white = "#fffdf8",
    gold = "#ffb938";
  let sky = g.createLinearGradient(0, 0, 0, 106);
  sky.addColorStop(0, "#c6baff");
  sky.addColorStop(0.65, "#ffe0de");
  sky.addColorStop(1, "#f9bdcf");
  r(0, 0, 236, 132, sky);
  function oval(x, y, w, h, c) {
    for (let i = -h; i <= h; i++) {
      let a = Math.round(w * Math.sqrt(1 - (i * i) / (h * h)));
      r(x - a, y + i, a * 2 + 1, 1, c);
    }
  }
  oval(112, 63, 20, 20, "#fff2c4");
  for (let [x, y] of [
    [41, 39],
    [102, 23],
    [192, 41],
    [71, 64],
    [217, 16],
  ]) {
    r(x, y, 31, 3, "#fff5f4");
    r(x + 6, y - 3, 19, 4, white);
    r(x + 11, y - 6, 9, 4, white);
  }
  for (let [x, y] of [
    [88, 31],
    [133, 12],
    [192, 21],
    [66, 15],
    [122, 42],
    [220, 57],
  ]) {
    r(x, y - 2, 1, 5, white);
    r(x - 2, y, 5, 1, white);
  }
  for (let [level, color] of [
    [0, "#b6a2ea"],
    [1, "#9180d4"],
    [2, "#6556ab"],
  ]) {
    for (let x = 0; x < 236; x += 2) {
      let y = Math.floor(
        76 +
          level * 12 +
          11 * Math.sin(x * 0.044 + level * 2) +
          5 * Math.sin(x * 0.113 + level) +
          2 * Math.sin(x * 0.23),
      );
      r(x, y, 2, 132 - y, color);
    }
  }
  function pine(x, y, h, c) {
    r(x - 1, y, 3, h, c);
    for (let i = 0; i < 3; i++)
      for (let j = 0; j < h * 0.38; j += 2) {
        let w = Math.floor(j * 0.42);
        r(x - w, y + Math.floor(h * i * 0.22) + j, 2 * w + 1, 2, c);
      }
  }
  for (let x = 0; x < 236; x += 7) pine(x, Math.round(96 + 6 * Math.sin(x * 0.12)), 26, "#574893");
  for (let [x, h] of [
    [232, 77],
    [218, 54],
    [207, 38],
    [79, 43],
    [94, 30],
    [61, 57],
  ])
    pine(x, 116 - h, h, "#3a306b");
  r(0, 115, 236, 17, "#352b62");
  for (let i = 0; i < 107; i++)
    r(
      (i * 53) % 236,
      115 + ((i * 7) % 17),
      3 + (i % 9),
      2,
      ["#53427e", "#8870bd", "#302754"][i % 3],
    );
  oval(161, 116, 49, 5, ink);
  oval(165, 87, 30, 30, ink);
  oval(164, 63, 26, 28, ink);
  oval(159, 91, 22, 24, white);
  oval(150, 65, 11, 13, white);
  oval(166, 65, 11, 13, white);
  oval(158, 73, 16, 9, white);
  for (let x of [149, 165]) {
    oval(x, 66, 2, 4, ink);
    r(x - 1, 64, 1, 2, white);
  }
  oval(156, 72, 6, 3, gold);
  r(153, 74, 7, 2, "#ee802c");
  for (let i = 0; i < 2; i++) {
    let c = i ? "#ad87ff" : "#503390";
    for (let x = -27; x <= 27; x++) {
      let y = 60 - Math.round(30 * Math.sqrt(1 - (x * x) / 729));
      r(164 + x, y + i, 2, 6 - i * 3, c);
    }
  }
  for (let x of [137, 188]) {
    oval(x, 63, 7, 12, ink);
    oval(x, 63, 5, 10, "#8854ec");
    r(x - 3, 57, 2, 11, "#c4a2ff");
  }
  oval(189, 91, 9, 16, ink);
  oval(183, 112, 11, 5, ink);
  oval(183, 111, 9, 4, gold);
  for (let y = 0; y < 30; y++) {
    let x = 108 + Math.floor(y / 4);
    r(x, 84 + y, 46, 1, ink);
    if (y > 1) r(x + 2, 84 + y, 42, 1, y < 4 ? "#aba1d6" : "#615784");
  }
  r(115, 112, 59, 5, ink);
  r(116, 112, 56, 2, "#aea4dd");
  for (let j = 0; j < 5; j++) {
    r(128 + j, 94 + j, 3, 2, white);
    r(128 + j, 102 - j, 3, 2, white);
  }
  r(136, 102, 7, 2, white);
}
