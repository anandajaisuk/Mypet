const fs = require('fs');
const { PNG } = require('pngjs');

fs.createReadStream('public/dog_final.png')
    .pipe(new PNG())
    .on('parsed', function () {
        const cols = 4;
        const rows = 4;
        const cellW = this.width / cols;
        const cellH = this.height / rows;

        const frames = [];
        const dirs = ['down', 'left', 'right', 'up'];

        for (let r = 0; r < rows; r++) {
            for (let c = 0; c < cols; c++) {
                let minX = cellW, minY = cellH, maxX = 0, maxY = 0;
                let hasPixels = false;

                for (let y = 0; y < cellH; y++) {
                    for (let x = 0; x < cellW; x++) {
                        const px = Math.floor(c * cellW + x);
                        const py = Math.floor(r * cellH + y);
                        const idx = (this.width * py + px) << 2;
                        if (this.data[idx + 3] > 10) {
                            hasPixels = true;
                            if (x < minX) minX = x;
                            if (x > maxX) maxX = x;
                            if (y < minY) minY = y;
                            if (y > maxY) maxY = y;
                        }
                    }
                }

                if (hasPixels) {
                    const w = maxX - minX + 1;
                    const h = maxY - minY + 1;
                    frames.push({
                        filename: `${dirs[r]}_${c}`,
                        frame: { x: Math.floor(c * cellW + minX), y: Math.floor(r * cellH + minY), w: w, h: h },
                        rotated: false,
                        trimmed: true,
                        spriteSourceSize: { x: 0, y: 0, w: w, h: h },
                        sourceSize: { w: w, h: h }
                    });
                }
            }
        }

        const atlas = { frames: frames };
        fs.writeFileSync('public/dog_atlas.json', JSON.stringify(atlas, null, 2));
        console.log('Saved to dog_atlas.json');
    });
