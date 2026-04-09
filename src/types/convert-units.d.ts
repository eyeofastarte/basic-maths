/**
 * Minimal typings for the CommonJS `convert-units` package (no upstream types).
 */
declare module "convert-units" {
  interface Converter {
    from(unit: string): this;
    to(unit: string): number;
    possibilities(measure?: string): string[];
    measures(): string[];
  }

  function convert(value: number): Converter;
  export default convert;
}
