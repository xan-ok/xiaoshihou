import sharp from "sharp";

export async function sanitizeImage(buffer: Buffer, mime: string) {
  let pipeline = sharp(buffer, { failOn: "error" }).rotate();

  if (mime === "image/jpeg") {
    pipeline = pipeline.jpeg({ quality: 90, mozjpeg: true });
  } else if (mime === "image/png") {
    pipeline = pipeline.png({ compressionLevel: 9, palette: false });
  } else if (mime === "image/webp") {
    pipeline = pipeline.webp({ quality: 90 });
  } else {
    throw new Error("仅支持 jpg、png、webp 图片");
  }

  // sharp 默认不写入 EXIF/IPTC/XMP，rotate() 会按方向信息转正后丢弃元数据
  return pipeline.toBuffer();
}
