"use strict";

exports.__esModule = true;
exports.default = exports.ScrollContext = void 0;
var _StateStorage = _interopRequireDefault(require("farce/StateStorage"));
var _react = _interopRequireWildcard(require("react"));
var _scrollBehavior = _interopRequireDefault(require("scroll-behavior"));
function _interopRequireWildcard(e, t) { if ("function" == typeof WeakMap) var r = new WeakMap(), n = new WeakMap(); return (_interopRequireWildcard = function (e, t) { if (!t && e && e.__esModule) return e; var o, i, f = { __proto__: null, default: e }; if (null === e || "object" != typeof e && "function" != typeof e) return f; if (o = t ? n : r) { if (o.has(e)) return o.get(e); o.set(e, f); } for (const _t in e) "default" !== _t && {}.hasOwnProperty.call(e, _t) && ((i = (o = Object.defineProperty) && Object.getOwnPropertyDescriptor(e, _t)) && (i.get || i.set) ? o(f, _t, i) : f[_t] = e[_t]); return f; })(e, t); }
function _interopRequireDefault(e) { return e && e.__esModule ? e : { default: e }; }
const STORAGE_NAMESPACE = '@@scroll';
const ScrollContext = exports.ScrollContext = /*#__PURE__*/(0, _react.createContext)(null);
const defaultCreateScrollBehavior = config => new _scrollBehavior.default(config);
class ScrollManager extends _react.Component {
  constructor(props) {
    super(props);
    this.prevRenderArgs = null;
    this.shouldUpdateScroll = (prevRenderArgs, renderArgs) => {
      const {
        shouldUpdateScroll
      } = this.props;
      if (!shouldUpdateScroll) {
        return true;
      }

      // Hack to allow access to ScrollBehavior internals (e.g. stateStorage).
      return shouldUpdateScroll.call(this.scrollBehavior, prevRenderArgs, renderArgs);
    };
    this.registerScrollElement = (key, element) => {
      const {
        renderArgs
      } = this.props;
      this.scrollBehavior.registerElement(key, element, this.shouldUpdateScroll, renderArgs);
      return () => {
        this.scrollBehavior.unregisterElement(key);
      };
    };
    const {
      createScrollBehavior = defaultCreateScrollBehavior,
      renderArgs: _renderArgs
    } = props;
    const {
      router
    } = _renderArgs;
    this.scrollBehavior = createScrollBehavior({
      addNavigationListener: router.addNavigationListener,
      stateStorage: new _StateStorage.default(router, STORAGE_NAMESPACE),
      getCurrentLocation: () => this.props.renderArgs.location,
      shouldUpdateScroll: this.shouldUpdateScroll
    });
    this.scrollContext = {
      scrollBehavior: this.scrollBehavior,
      registerScrollElement: this.registerScrollElement
    };
    this.prevRenderArgs = null;
  }
  componentDidMount() {
    this.maybeUpdateScroll();
  }
  componentDidUpdate() {
    this.maybeUpdateScroll();
  }
  componentWillUnmount() {
    this.scrollBehavior.stop();
  }
  maybeUpdateScroll() {
    const {
      renderArgs
    } = this.props;
    const prevLocation = this.prevRenderArgs && this.prevRenderArgs.location;
    if (renderArgs.location === prevLocation || !(renderArgs.elements || renderArgs.error)) {
      // If the location hasn't actually changed, or if we're in a global
      // pending state, don't update the scroll position.
      return;
    }
    const restoreScroll = () => {
      this.scrollBehavior.updateScroll(this.prevRenderArgs, renderArgs);
      this.prevRenderArgs = renderArgs;
    };

    // ISSUE: scroll restoration happens before all images/content load causing
    // incorrect restoration as page height shifts and scroll position drifts downward
    // PATCH: wrapping the restoration in a RAF delays scroll until React commits
    // to DOM with the loaded images and browser paints with the correct height
    requestAnimationFrame(() => {
      restoreScroll();
    });
  }
  render() {
    return /*#__PURE__*/_react.default.createElement(ScrollContext.Provider, {
      value: this.scrollContext
    }, this.props.children);
  }
}
var _default = exports.default = ScrollManager;