const fs = require('fs');
const buffer = fs.readFileSync('public/dog_new_sprite.png');
// Very naive PNG header reading for width and height
if (buffer.toString('hex', 0, 8) === '89504e470d0a1a0a') {
    const width = buffer.readUInt32BE(16);
    const height = buffer.readUInt32BE(20);
    console.log(`Dimensions: ${width}x${height}`);
} else {
    console.log('Not a valid PNG');
}
