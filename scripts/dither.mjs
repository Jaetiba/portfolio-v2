import sharp from "sharp";

const matrix = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
const width = 173;
const { data, info } = await sharp("public/images/nifemi.jpg")
  .rotate()
  .resize(width, 142)
  .removeAlpha()
  .toColourspace("srgb")
  .raw()
  .toBuffer({ resolveWithObject: true });
for (let i = 0; i < data.length; i += 3) {
  const x = (i / 3) % width,
    y = Math.floor(i / 3 / width);
  const luma =
    (data[i] * 0.2126 + data[i + 1] * 0.7152 + data[i + 2] * 0.0722) / 255;
  const threshold = (matrix[(y % 4) * 4 + (x % 4)] + 0.5) / 16;
  data.set(luma > threshold ? [239, 238, 235] : [30, 30, 30], i);
}
await sharp(data, { raw: info })
  .png()
  .toFile("public/images/nifemi-dither.png");
