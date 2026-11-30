'use strict';
// Typography only: keep URLs verbatim, including externally authored addresses.
module.exports = function normalizeDashes(text) {
 return String(text).split(/(https?:\/\/[^\s"'<>\\]+)/g).map((part,index) => index % 2 ? part : part.replace(/[\u05be\u2010-\u2015\u2212\ufe58\ufe63\uff0d]/g, '-')).join('');
};
