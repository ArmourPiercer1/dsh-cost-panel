/**
 * Ambient module declaration for the plugin's global stylesheet. The build
 * turns the sheet into an injecting module that exports an identity class
 * map, so the default import is that map; typing it loose keeps the
 * declaration honest without duplicating the map by hand.
 */
declare module '*.css' {
  const classes: Record<string, string>
  export default classes
}
