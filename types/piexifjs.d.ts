declare module "piexifjs" {
  type Exif = Record<string, Record<string | number, unknown>>;
  const piexif: {
    load(data: string): Exif;
    dump(exif: Exif): string;
    insert(exif: string, data: string): string;
    remove(data: string): string;
    ImageIFD: Record<string, number>;
  };
  export default piexif;
}
