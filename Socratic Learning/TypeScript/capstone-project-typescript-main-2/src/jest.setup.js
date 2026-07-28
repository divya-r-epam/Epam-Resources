/**
 * Jest setup: polyfill TextEncoder / TextDecoder for jsdom compatibility.
 * Required because jsdom depends on whatwg-url which expects these globals.
 */
const { TextEncoder, TextDecoder } = require("util");

if (!global.TextEncoder) {
  global.TextEncoder = TextEncoder;
}
if (!global.TextDecoder) {
  global.TextDecoder = TextDecoder;
}
