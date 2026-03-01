const fs = require('fs');
const path = require('path');

const frameW = 64;
const frameH = 64;
const cols = 3; // walk1, idle, walk2
const rows = 8; // down, down-left, left, up-left, up, up-right, right, down-right

const outSvg = path.join(__dirname, 'public', 'dog_8dir.svg');
const outJson = path.join(__dirname, 'public', 'dog_8dir.json');

// Colors
const bodyC = '#cd9a5b';
const earC = '#8a5a2e';
const legC = '#b07f43';
const eyeC = '#000000';
const shadowC = 'rgba(0,0,0,0.3)';

let svgContent = `<svg width="${frameW * cols}" height="${frameH * rows}" viewBox="0 0 ${frameW * cols} ${frameH * rows}" xmlns="http://www.w3.org/2000/svg">\n`;
svgContent += `  <style>
    .body { fill: ${bodyC}; }
    .ear { fill: ${earC}; }
    .leg { fill: ${legC}; }
    .eye { fill: ${eyeC}; }
    .shadow { fill: ${shadowC}; }
  </style>\n`;

const directions = ['down', 'down-left', 'left', 'up-left', 'up', 'up-right', 'right', 'down-right'];

for (let r = 0; r < rows; r++) {
    const dir = directions[r];
    for (let c = 0; c < cols; c++) {
        const xOffset = c * frameW;
        const yOffset = r * frameH;
        const cx = 32;
        const cy = 32;

        let frameSvg = `  <g transform="translate(${xOffset}, ${yOffset})">\n`;
        // Shadow
        frameSvg += `    <ellipse cx="32" cy="56" rx="16" ry="6" class="shadow"/>\n`;

        // Calculate leg animation
        let leftLegY = 0;
        let rightLegY = 0;
        if (c === 0) { leftLegY = -4; rightLegY = 2; }
        else if (c === 2) { leftLegY = 2; rightLegY = -4; }

        if (dir.includes('left') || dir.includes('right')) {
            // Legs for side views
            frameSvg += `    <rect x="${cx - 8}" y="${cy + 12 + leftLegY}" width="6" height="10" rx="2" class="leg"/>\n`;
            frameSvg += `    <rect x="${cx + 2}" y="${cy + 12 + rightLegY}" width="6" height="10" rx="2" class="leg"/>\n`;

            // Body shape for side
            let bx = dir.includes('left') ? cx - 16 : cx - 12;
            frameSvg += `    <rect x="${bx}" y="${cy - 4}" width="28" height="18" rx="6" class="body"/>\n`;

            // Head
            let hx = dir.includes('left') ? cx - 20 : cx + 4;
            frameSvg += `    <rect x="${hx}" y="${cy - 16}" width="16" height="16" rx="4" class="body"/>\n`;

            // Ear
            let ex = dir.includes('left') ? cx - 10 : cx + 4;
            frameSvg += `    <rect x="${ex}" y="${cy - 18}" width="6" height="14" rx="2" class="ear"/>\n`;

            // Eye
            if (!dir.includes('up')) {
                let eyy = dir.includes('left') ? cx - 14 : cx + 10;
                frameSvg += `    <circle cx="${eyy}" cy="${cy - 10}" r="2" class="eye"/>\n`;
            }
        } else {
            // Front / Back views (down, up)
            frameSvg += `    <rect x="${cx - 10}" y="${cy + 12 + leftLegY}" width="6" height="10" rx="2" class="leg"/>\n`;
            frameSvg += `    <rect x="${cx + 4}" y="${cy + 12 + rightLegY}" width="6" height="10" rx="2" class="leg"/>\n`;

            frameSvg += `    <rect x="${cx - 14}" y="${cy - 4}" width="28" height="20" rx="6" class="body"/>\n`;

            // Head
            frameSvg += `    <rect x="${cx - 12}" y="${cy - 20}" width="24" height="20" rx="6" class="body"/>\n`;

            // Ears
            frameSvg += `    <rect x="${cx - 16}" y="${cy - 18}" width="8" height="12" rx="3" class="ear"/>\n`;
            frameSvg += `    <rect x="${cx + 8}" y="${cy - 18}" width="8" height="12" rx="3" class="ear"/>\n`;

            if (dir === 'down') {
                frameSvg += `    <circle cx="${cx - 6}" cy="${cy - 10}" r="2" class="eye"/>\n`;
                frameSvg += `    <circle cx="${cx + 6}" cy="${cy - 10}" r="2" class="eye"/>\n`;
            }
        }

        frameSvg += `  </g>\n`;
        svgContent += frameSvg;
    }
}

svgContent += `</svg>`;

fs.writeFileSync(outSvg, svgContent);

const jsonContent = {
    textures: [{
        image: "dog_8dir.svg",
        format: "RGBA8888",
        size: { w: frameW * cols, h: frameH * rows },
        scale: 1,
        frames: []
    }]
};

for (let r = 0; r < rows; r++) {
    const dir = directions[r];
    for (let c = 0; c < cols; c++) {
        const f = {
            filename: `dog_${dir}_${c + 1}`,
            frame: { x: c * frameW, y: r * frameH, w: frameW, h: frameH }
        };
        jsonContent.textures[0].frames.push(f);
    }
}

fs.writeFileSync(outJson, JSON.stringify(jsonContent, null, 2));
console.log('SVG & JSON generated successfully.');
