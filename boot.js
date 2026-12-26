/* Shadow Aden standalone web boot — provides the canvas sandbox globals */
var saRoot = document.getElementById("sa-root");
var saStopped = false;
var saListeners = [];
var saOn = function (target, evt, fn, opts) {
  target.addEventListener(evt, fn, opts);
  saListeners.push([target, evt, fn, opts]);
};
var saW = function () { return saRoot.clientWidth || window.innerWidth; };
var saH = function () { return saRoot.clientHeight || window.innerHeight; };
