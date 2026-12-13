declare module "imagetracerjs" {
  type TracerOptions = Record<string, unknown>;

  const ImageTracer: {
    imagedataToSVG(imgd: ImageData, options: TracerOptions): string;
    optionpresets: Record<string, TracerOptions>;
  };

  export default ImageTracer;
}
